package com.lenz.kloud.service.zuora.impl;

import com.lenz.kloud.config.ZuoraConfig;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.invoice.BillRun;
import com.lenz.kloud.dto.zuora.invoice.BillRunResponse;
import com.lenz.kloud.dto.zuora.invoice.InvoiceFilesResponse;
import com.lenz.kloud.dto.zuora.invoice.InvoiceResponse;
import com.lenz.kloud.resilience.ResilienceEnabledService;
import com.lenz.kloud.resilience.ResilienceFallbacks;
import com.lenz.kloud.service.zuora.InvoiceService;
import com.lenz.kloud.util.zuora.ResponseType;
import com.lenz.kloud.util.zuora.WebClientUtil;
import com.lenz.kloud.util.zuora.ZuoraResponseParser;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.retry.Retry;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;

import java.util.Comparator;

@Service
public class InvoiceServiceImpl extends ResilienceEnabledService implements InvoiceService {

    private final ZuoraConfig zuoraConfig;

    public InvoiceServiceImpl(ResilienceFallbacks fallbacks,
                              RateLimiter rateLimiter,
                              CircuitBreaker circuitBreaker,
                              Retry retry,
                              WebClientUtil webClientUtil,
                              ZuoraResponseParser responseParser,
                              ZuoraConfig zuoraConfig) {
        super(webClientUtil, responseParser, fallbacks, rateLimiter, circuitBreaker, retry);
        this.zuoraConfig = zuoraConfig;
    }

    @Override
    public Mono<ApiResponseWrapper> getInvoice(String accountId) {
        return executeGet(zuoraConfig.getInvoices() + "/" + accountId,
                InvoiceResponse.class,
                ResponseType.INVOICE_HISTORY, null,
                "getInvoice");
    }

    @Override
    public Mono<ApiResponseWrapper> createInvoice(BillRun billRun) {
        return executePost(
                zuoraConfig.getBillRun(),
                billRun,
                BillRunResponse.class,
                ResponseType.BILLRUN_CREATION, null,
                "createInvoice"
        );
    }


    @Override
    public Mono<byte[]> downloadInvoiceFile(String invoiceId) {
        return executeGet(
                zuoraConfig.getInvoiceFiles(),
                InvoiceFilesResponse.class,
                ResponseType.INVOICE_FILES,null,
                "getInvoiceFiles", invoiceId
        ).flatMap(invoiceFilesResponse -> {

            if (invoiceFilesResponse.getStatusCode() != HttpStatus.OK.value()
                    || !(invoiceFilesResponse.getData() instanceof InvoiceFilesResponse filesResponse)) {
                return Mono.error(new IllegalStateException("Failed to fetch invoice files"));
            }

            var latestFile = filesResponse.getInvoiceFiles()
                    .stream()
                    .max(Comparator.comparingLong(InvoiceFilesResponse.InvoiceFile::getVersionNumber))
                    .orElseThrow(() -> new IllegalStateException("No invoice files found"));

            String pdfUrl = latestFile.getPdfFileUrl();

            // Extract filename from URL or use invoice ID
            String filename = extractFilename(pdfUrl, invoiceId);

            return executeGetFile(pdfUrl, null, "downloadInvoicePdf");
        });
    }

    private String extractFilename(String url, String invoiceId) {
        // Extract filename from URL if possible
        int lastSlash = url.lastIndexOf('/');
        if (lastSlash != -1 && lastSlash < url.length() - 1) {
            String filename = url.substring(lastSlash + 1);
            // Ensure it has .pdf extension
            return filename.endsWith(".pdf") ? filename : invoiceId + ".pdf";
        }
        return invoiceId + ".pdf";
    }
}
