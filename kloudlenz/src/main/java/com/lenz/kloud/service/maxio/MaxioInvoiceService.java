package com.lenz.kloud.service.maxio;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.invoice.MaxioInvoiceCreationRequestWrapper;
import com.lenz.kloud.dto.maxio.refund.MaxioRefundRequest;
import org.springframework.http.ResponseEntity;
import reactor.core.publisher.Mono;

public interface MaxioInvoiceService {
    Mono<ApiResponseWrapper> getInvoices(String accountId);

    Mono<ApiResponseWrapper> createInvoice(String subscriptionId, MaxioInvoiceCreationRequestWrapper requestWrapper);

    Mono<ApiResponseWrapper> createRefund(String invoiceId, MaxioRefundRequest refundRequest);

    Mono<ResponseEntity<byte[]>> downloadInvoicePdf(String invoiceId);
}
