package com.lenz.kloud.controller.zuora;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.CreatePaymentMethod;
import com.lenz.kloud.dto.zuora.payment.CreatePaymentRequest;
import com.lenz.kloud.dto.zuora.payment.CreateRefundRequest;
import com.lenz.kloud.service.zuora.PaymentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("${zuora.api.base-path}/payment")
public class PaymentController {

    private static final Logger logger = LoggerFactory.getLogger(PaymentController.class);
    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/getPayment/{accountId}")
    public Mono<ApiResponseWrapper> getPayment(@PathVariable String accountId) {
        logger.info("Request received to get payment for accountId: {}", accountId);
        return paymentService.getPayment(accountId);
    }

    @PostMapping("/createPaymentMethod")
    public Mono<ApiResponseWrapper> createPaymentMethod(@RequestBody CreatePaymentMethod createPaymentMethod) {
        logger.info("Request received to create payment method");
        return paymentService.createPaymentMethod(createPaymentMethod);
    }

    @GetMapping("/getPaymentMethod/{accountId}")
    public Mono<ApiResponseWrapper> getPaymentMethod(@PathVariable String accountId) {
        logger.info("Request received to get payment method for accountId: {}", accountId);
        return paymentService.getPaymentMethod(accountId);
    }

    @PostMapping("/createPayment")
    public Mono<ApiResponseWrapper> createPayment(@RequestBody CreatePaymentRequest createPaymentRequest) {
        logger.info("Request received to create payment");
        return paymentService.createPayment(createPaymentRequest);
    }

    @GetMapping("/getPaymentGateways")
    public Mono<ApiResponseWrapper> getPaymentGateways() {
        logger.info("Request received to get payment gateways");
        return paymentService.getPaymentGateways();
    }

    @GetMapping("/getHpmSignature/{pageId}/{accountId}")
    public Mono<ApiResponseWrapper> getHpmSignature(@PathVariable String pageId, @PathVariable String accountId) {
        logger.info("Request received to get HPM signature for pageId: {} and accountId: {}", pageId, accountId);
        return paymentService.getHpmSignature(pageId, accountId);
    }

    @PostMapping("/associate-payment-method/{accountId}/{paymentMethodId}")
    public Mono<ApiResponseWrapper> associatePaymentMethod(@PathVariable String accountId,
                                                           @PathVariable String paymentMethodId) {
        logger.info("Request received to associate payment method {} with account {}", paymentMethodId, accountId);
        return paymentService.linkPaymentMethod(accountId, paymentMethodId);
    }

    @PostMapping("/createRefund/{paymentKey}")
    public Mono<ApiResponseWrapper> createRefund(@PathVariable String paymentKey, @RequestBody CreateRefundRequest createRefundRequest) {
        logger.info("Request received to create refund {}", paymentKey);
        return paymentService.createRefund(paymentKey, createRefundRequest);
    }

    @GetMapping("/getRefunds/{accountId}")
    public Mono<ApiResponseWrapper> getRefunds(@PathVariable String accountId) {
        logger.info("Request received to get refunds for accountId: {}", accountId);
        return paymentService.getRefunds(accountId);
    }
}
