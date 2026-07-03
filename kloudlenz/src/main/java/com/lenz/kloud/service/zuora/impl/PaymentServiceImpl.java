package com.lenz.kloud.service.zuora.impl;

import com.lenz.kloud.config.ZuoraConfig;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.CreatePaymentMethod;
import com.lenz.kloud.dto.zuora.payment.*;
import com.lenz.kloud.resilience.ResilienceEnabledService;
import com.lenz.kloud.resilience.ResilienceFallbacks;
import com.lenz.kloud.service.zuora.AccountService;
import com.lenz.kloud.service.zuora.PaymentService;
import com.lenz.kloud.util.zuora.ResponseType;
import com.lenz.kloud.util.zuora.WebClientUtil;
import com.lenz.kloud.util.zuora.ZuoraResponseParser;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.retry.Retry;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.util.HashMap;
import java.util.Map;

@Service
public class PaymentServiceImpl extends ResilienceEnabledService implements PaymentService {

    private final ZuoraConfig zuoraConfig;
    private final AccountService accountService;

    public PaymentServiceImpl(ResilienceFallbacks fallbacks,
                              RateLimiter rateLimiter,
                              CircuitBreaker circuitBreaker,
                              Retry retry,
                              WebClientUtil webClientUtil,
                              ZuoraResponseParser responseParser,
                              ZuoraConfig zuoraConfig,
                              AccountService accountService) {
        super(webClientUtil, responseParser, fallbacks, rateLimiter, circuitBreaker, retry);
        this.zuoraConfig = zuoraConfig;
        this.accountService = accountService;
    }

    @Override
    public Mono<ApiResponseWrapper> getPayment(String accountId) {
        return executeGet(zuoraConfig.getPayment() + "/" + accountId,
                PaymentResponse.class,
                ResponseType.PAYMENT_HISTORY,null,
                "getPayment");
    }

    @Override
    public Mono<ApiResponseWrapper> createPaymentMethod(CreatePaymentMethod createPaymentMethod) {
        return executePost(zuoraConfig.getPaymentMethods(),
                createPaymentMethod,
                CreatePaymentMethodResponse.class,
                ResponseType.PAYMENT_METHOD_CREATION,null,
                "createPaymentMethod");
    }

    @Override
    public Mono<ApiResponseWrapper> getPaymentMethod(String accountId) {
        return executeGet(zuoraConfig.getRetrievePaymentMethods() + "/" + accountId + "/payment-methods",
                PaymentMethodResponse.class,
                ResponseType.PAYMENT_METHOD_RETRIEVED,null,
                "getPaymentMethod");
    }

    @Override
    public Mono<ApiResponseWrapper> createPayment(CreatePaymentRequest createPaymentRequest) {
        // Step 1: Fetch account details to get paymentGatewayNumber
        return accountService.getAccountDetails(createPaymentRequest.getAccountId())
                .flatMap(accountResponse -> {
                    // Extract paymentGatewayNumber from account details
                    com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
                    com.lenz.kloud.dto.zuora.account.details.AccountDetailsResponse accountDetails = mapper
                            .convertValue(accountResponse.getData(),
                                    com.lenz.kloud.dto.zuora.account.details.AccountDetailsResponse.class);

                    String paymentGatewayNumber = accountDetails.getBillingAndPayment()
                            .getPaymentGatewayNumber();

                    if (paymentGatewayNumber == null || paymentGatewayNumber.isEmpty()) {
                        return Mono.error(new RuntimeException(
                                "Payment gateway number not found in account details"));
                    }

                    // Step 2: Fetch all payment gateways
                    return getPaymentGateways()
                            .flatMap(gatewaysResponse -> {
                                // Extract gateways list
                                PaymentGatewaysResponse gateways = mapper.convertValue(
                                        gatewaysResponse.getData(),
                                        PaymentGatewaysResponse.class);

                                if (gateways == null
                                        || gateways.getPaymentGateways() == null
                                        || gateways.getPaymentGateways()
                                        .isEmpty()) {
                                    return Mono.error(new RuntimeException(
                                            "No payment gateways found in the system"));
                                }

                                // Step 3: Find matching gateway by number
                                String gatewayId = gateways.getPaymentGateways()
                                        .stream()
                                        .filter(gateway -> gateway
                                                .getNumber() != null
                                                && gateway.getNumber()
                                                .equals(paymentGatewayNumber))
                                        .map(PaymentGateway::getId)
                                        .findFirst()
                                        .orElseThrow(() -> new RuntimeException(
                                                "Payment gateway not found for number: "
                                                        + paymentGatewayNumber));

                                // Step 4: Set gatewayId in request
                                createPaymentRequest.setGatewayId(gatewayId);

                                // Step 5: Call Zuora create payment API
                                return executePost(zuoraConfig.getCreatePayment(),
                                        createPaymentRequest,
                                        CreatePaymentResponse.class,
                                        ResponseType.PAYMENT_CREATION,null,
                                        "createPayment");
                            });
                });
    }

    public Mono<ApiResponseWrapper> getPaymentGateways() {
        return executeGet(zuoraConfig.getPaymentGateways(),
                PaymentGatewaysResponse.class,
                ResponseType.PAYMENT_HISTORY,null,
                "getPaymentGateways");
    }

    @Override
    public Mono<ApiResponseWrapper> getHpmSignature(String pageId, String accountId) {
        String hpmUri = zuoraConfig.getBaseUrl().replace("rest.", "") + "/apps/PublicHostedPageLite.do";
        HpmSignatureRequest request = new HpmSignatureRequest(hpmUri, "POST", pageId);

        return executePost("/v1/rsa-signatures",
                request,
                HpmSignatureResponse.class,
                ResponseType.HPM_SIGNATURE_RETRIEVED,null,
                "getHpmSignature");
    }

    @Override
    public Mono<ApiResponseWrapper> linkPaymentMethod(String accountId, String paymentMethodId) {
        Map<String, String> request = new HashMap<>();
        request.put("defaultPaymentMethodId", paymentMethodId);

        return executePut(zuoraConfig.getRetrieveAccount() + "/" + accountId,
                request,
                ZuoraSuccessResponse.class,
                ResponseType.PAYMENT_METHOD_LINKED,null,
                "linkPaymentMethod");
    }

    @Override
    public Mono<ApiResponseWrapper> createRefund(String paymentKey, CreateRefundRequest createRefundRequest) {
        return executePost(zuoraConfig.getCreatePayment() + "/" + paymentKey + zuoraConfig.getCreateRefund(),
                createRefundRequest,
                CreateRefundResponse.class,
                ResponseType.REFUND_CREATION,null,
                "createRefund");
    }

    @Override
    public Mono<ApiResponseWrapper> getRefunds(String accountId) {
        Map<String, String> queryParams = Map.of("accountId", accountId);
        return executeGet(zuoraConfig.getRetrieveRefunds(),
                RefundsResponse.class,
                ResponseType.REFUNDS_RETRIEVED,
                queryParams,
                "getRefunds");
    }
}
