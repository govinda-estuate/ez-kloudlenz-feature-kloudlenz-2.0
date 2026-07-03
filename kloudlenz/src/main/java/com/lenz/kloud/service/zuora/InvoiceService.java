package com.lenz.kloud.service.zuora;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.invoice.BillRun;
import reactor.core.publisher.Mono;

public interface InvoiceService {
    Mono<ApiResponseWrapper> getInvoice(String accountId);

    Mono<ApiResponseWrapper> createInvoice(BillRun billRun);

    Mono<byte[]> downloadInvoiceFile(String invoiceId);
}
