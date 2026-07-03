package com.lenz.kloud.controller.maxio;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.payment.CompositePaymentRequest;
import com.lenz.kloud.dto.maxio.payment.MakePaymentRequest;
import com.lenz.kloud.dto.maxio.payment.PaymentProfileRequest;
import com.lenz.kloud.service.maxio.MaxioPaymentService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("${maxio.api.base-path}/payment")
public class MaxioPaymentController {

    private static final Logger logger = LoggerFactory.getLogger(MaxioPaymentController.class);
    private final MaxioPaymentService maxioPaymentService;

    public MaxioPaymentController(MaxioPaymentService maxioPaymentService) {
        this.maxioPaymentService = maxioPaymentService;
    }

    @GetMapping("/getPayment/{accountId}")
    public Mono<ApiResponseWrapper> getPayments(@PathVariable String accountId) {
        logger.info("Request received to fetch payments for account: {}", accountId);
        return maxioPaymentService.getPayments(accountId);
    }

    @PostMapping("/createPaymentMethod")
    public Mono<ApiResponseWrapper> createPaymentProfile(@RequestBody PaymentProfileRequest request) {
        logger.info("Request received to create payment profile for customer: {}",
                request.getPaymentProfile().getCustomerId());
        return maxioPaymentService.createPaymentProfile(request);
    }

    @GetMapping("/getPaymentMethod/{customerId}")
    public Mono<ApiResponseWrapper> getPaymentProfiles(@PathVariable String customerId) {
        logger.info("Request received to fetch payment profiles for customer: {}", customerId);
        return maxioPaymentService.getPaymentProfiles(customerId);
    }

    @GetMapping("/getInvoices/{customerId}")
    public Mono<ApiResponseWrapper> getInvoices(@PathVariable String customerId) {
        logger.info("Request received to fetch invoices for customer: {}", customerId);
        return maxioPaymentService.getInvoices(customerId);
    }

    @PostMapping("/makePayment")
    public Mono<ApiResponseWrapper> makePayment(@RequestBody MakePaymentRequest request) {
        logger.info("Request received to make payment");
        return maxioPaymentService.makePayment(request);
    }

    @PostMapping("/processPayment")
    public Mono<ApiResponseWrapper> processCompositePayment(@RequestBody CompositePaymentRequest request) {
        logger.info("Request received to process composite payment for customer: {}", request.getCustomerId());
        return maxioPaymentService.processCompositePayment(request);
    }

    @GetMapping("/getRefunds/{customerId}")
    public Mono<ApiResponseWrapper> getRefunds(@PathVariable String customerId) {
        logger.info("Request received to fetch refunds for customer: {}", customerId);
        return maxioPaymentService.getRefunds(customerId);
    }
}
