package com.lenz.kloud.controller.maxio;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.invoice.MaxioInvoiceCreationRequestWrapper;
import com.lenz.kloud.dto.maxio.refund.MaxioRefundRequest;
import com.lenz.kloud.service.maxio.MaxioInvoiceService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("${maxio.api.base-path}/invoice")
public class MaxioInvoiceController {

    private final MaxioInvoiceService maxioInvoiceService;
    private static final Logger logger = LoggerFactory.getLogger(MaxioInvoiceController.class);

    public MaxioInvoiceController(MaxioInvoiceService maxioInvoiceService) {
        this.maxioInvoiceService = maxioInvoiceService;
    }

    @GetMapping("/getInvoice/{accountId}")
    public Mono<ApiResponseWrapper> getInvoices(@PathVariable String accountId) {
        logger.info("Request received to fetch invoices for account: {}", accountId);
        return maxioInvoiceService.getInvoices(accountId);
    }

    @PostMapping("/create/{subscriptionId}")
    public Mono<ApiResponseWrapper> createInvoice(
            @PathVariable String subscriptionId,
            @RequestBody MaxioInvoiceCreationRequestWrapper requestWrapper) {
        logger.info("Request received to create invoice for subscription: {}", subscriptionId);
        return maxioInvoiceService.createInvoice(subscriptionId, requestWrapper);
    }

    @PostMapping("/createRefund/{invoiceId}")
    public Mono<ApiResponseWrapper> createRefund(
            @PathVariable String invoiceId,
            @RequestBody MaxioRefundRequest refundRequest) {
        logger.info("Request received to create refund for invoices: {}", invoiceId);
        return maxioInvoiceService.createRefund(invoiceId, refundRequest);
    }

    @GetMapping("/download/{invoiceId}.pdf")
    public Mono<ResponseEntity<byte[]>> downloadInvoicePdf(
            @PathVariable String invoiceId) {
        logger.info("Request received to download invoice PDF: {}", invoiceId);
        return maxioInvoiceService.downloadInvoicePdf(invoiceId);
    }


}
