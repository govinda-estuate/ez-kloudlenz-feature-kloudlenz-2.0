package com.lenz.kloud.service.maxio;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.payment.CompositePaymentRequest;
import com.lenz.kloud.dto.maxio.payment.MakePaymentRequest;
import com.lenz.kloud.dto.maxio.payment.PaymentProfileRequest;
import reactor.core.publisher.Mono;

public interface MaxioPaymentService {
    Mono<ApiResponseWrapper> getPayments(String accountId);

    Mono<ApiResponseWrapper> createPaymentProfile(PaymentProfileRequest request);

    Mono<ApiResponseWrapper> getPaymentProfiles(String customerId);

    Mono<ApiResponseWrapper> getInvoices(String customerId);

    Mono<ApiResponseWrapper> makePayment(MakePaymentRequest request);

    Mono<ApiResponseWrapper> processCompositePayment(CompositePaymentRequest request);

    Mono<ApiResponseWrapper> getRefunds(String customerId);
}
