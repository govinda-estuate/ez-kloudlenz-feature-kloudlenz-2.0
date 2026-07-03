package com.lenz.kloud.service.zuora;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.CreatePaymentMethod;
import com.lenz.kloud.dto.zuora.payment.CreatePaymentRequest;
import com.lenz.kloud.dto.zuora.payment.CreateRefundRequest;
import reactor.core.publisher.Mono;

public interface PaymentService {
    Mono<ApiResponseWrapper> getPayment(String accountId);

    Mono<ApiResponseWrapper> createPaymentMethod(CreatePaymentMethod createPaymentMethod);

    Mono<ApiResponseWrapper> getPaymentMethod(String accountId);

    Mono<ApiResponseWrapper> createPayment(CreatePaymentRequest createPaymentRequest);

    Mono<ApiResponseWrapper> getPaymentGateways();

    Mono<ApiResponseWrapper> getHpmSignature(String pageId, String accountId);

    Mono<ApiResponseWrapper> linkPaymentMethod(String accountId, String paymentMethodId);

    Mono<ApiResponseWrapper> createRefund(String paymentKey, CreateRefundRequest createRefundRequest);

    Mono<ApiResponseWrapper> getRefunds(String accountId);
}
