package com.lenz.kloud.controller.zuora;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.invoice.BillRun;
import com.lenz.kloud.service.zuora.InvoiceService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("${zuora.api.base-path}/invoice")
public class InvoiceController {
    private static final Logger logger = LoggerFactory.getLogger(InvoiceController.class);

    private final InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @PostMapping("/create")
    public Mono<ApiResponseWrapper> createInvoice(@RequestBody BillRun billRun) {
        logger.info("Request received to create invoice in Zuora");
        return invoiceService.createInvoice(billRun);
    }

    @GetMapping("/getInvoice/{accountId}")
    public Mono<ApiResponseWrapper> getInvoice(@PathVariable String accountId) {
        logger.info("Request received to get invoice for accountId: {}", accountId);
        return invoiceService.getInvoice(accountId);
    }

    @GetMapping("/download/{invoiceId}")
    public Mono<ResponseEntity<byte[]>> downloadInvoiceFile(@PathVariable String invoiceId) {

        return invoiceService.downloadInvoiceFile(invoiceId)
                .map(signedPdf ->
                        ResponseEntity.ok()
                                .header(HttpHeaders.CONTENT_DISPOSITION,
                                        "attachment; filename=signed-" + invoiceId + ".pdf")
                                .contentType(MediaType.APPLICATION_PDF)
                                .body(signedPdf)
                )
                .onErrorResume(e -> {
                    logger.error("Error generating signed PDF for invoice {}: {}",
                           invoiceId, e.getMessage(), e);
                    return Mono.just(ResponseEntity.internalServerError().build());
                });
    }
}
