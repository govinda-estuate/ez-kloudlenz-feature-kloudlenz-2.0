package com.lenz.kloud.service.maxio.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lenz.kloud.config.MaxioConfig;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.invoice.*;
import com.lenz.kloud.dto.maxio.refund.MaxioRefundInvoice;
import com.lenz.kloud.dto.maxio.refund.MaxioRefundRequest;
import com.lenz.kloud.dto.maxio.refund.WebhookEventsResponse;
import com.lenz.kloud.repository.AccountRepository;
import com.lenz.kloud.service.maxio.MaxioInvoiceService;
import com.lenz.kloud.util.maxio.MaxioWebClientUtil;
import io.netty.resolver.DefaultAddressResolverGroup;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;
import reactor.netty.http.client.HttpClient;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.List;

@Slf4j
@Service
public class MaxioInvoiceServiceImpl implements MaxioInvoiceService {

    private final AccountRepository accountRepository;
    private final MaxioConfig maxioConfig;
    private final WebClient webClient;
    private final MaxioWebClientUtil maxioWebClientUtil;

    public MaxioInvoiceServiceImpl(AccountRepository accountRepository,
                                   MaxioConfig maxioConfig, MaxioWebClientUtil maxioWebClientUtil) {
        this.accountRepository = accountRepository;
        this.maxioConfig = maxioConfig;
        this.maxioWebClientUtil = maxioWebClientUtil;

        // Create HttpClient with custom DNS resolver
        HttpClient httpClient = HttpClient.create()
                .resolver(DefaultAddressResolverGroup.INSTANCE);

        this.webClient = WebClient.builder()
                .baseUrl(maxioConfig.getBaseUrl())
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .build();
    }

    public Mono<ApiResponseWrapper> getInvoices(String accountId) {
        // accountId is the Maxio customer ID from the database
        String customerId = accountId;

        // Fetch invoices from Maxio API
        String credentials = maxioConfig.getKey() + ":x";
        String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

        return webClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path(maxioConfig.getInvoiceEndpoint())
                        .queryParam("customer_id", customerId)
                        .build())
                .header("Authorization", "Basic " + encodedAuth)
                .retrieve()
                .onStatus(
                        status -> status.is4xxClientError() || status.is5xxServerError(),
                        clientResponse -> clientResponse.bodyToMono(String.class)
                                .defaultIfEmpty("")
                                .flatMap(body -> {
                                    var statusCode = clientResponse.statusCode();
                                    String message = "Error from Maxio/Chargify (" + statusCode.value() + "): " + body;
                                    return Mono.error(new org.springframework.web.server.ResponseStatusException(
                                            HttpStatus.valueOf(statusCode.value()), message));
                                })
                )
                .bodyToMono(String.class)
                .flatMap(response -> {
                    try {
                        ObjectMapper mapper = new ObjectMapper();
                        // Parse response wrapper with invoices array
                        MaxioInvoicesResponse invoicesResponse = mapper.readValue(response, MaxioInvoicesResponse.class);
                        // Filter invoices to only include those for the requested customer
                        List<MaxioInvoiceSimplified> simplifiedInvoices = invoicesResponse.getInvoices().stream()
                                .filter(invoice -> invoice.getCustomerId() != null && invoice.getCustomerId().equals(customerId))
                                .map(MaxioInvoiceSimplified::fromMaxioInvoice)
                                .toList();

                        return Mono.just(new ApiResponseWrapper(
                                "Invoices fetched successfully",
                                HttpStatus.OK.value(),
                                simplifiedInvoices
                        ));
                    } catch (Exception e) {
                        return Mono.error(new RuntimeException("Failed to parse invoices", e));
                    }
                });
    }

    public Mono<ApiResponseWrapper> createInvoice(String subscriptionId, MaxioInvoiceCreationRequestWrapper requestWrapper) {
        // Fetch invoice creation endpoint and replace {id} with subscriptionId
        String endpoint = maxioConfig.getCreateInvoiceEndpoint().replace("{id}", subscriptionId);

        // Prepare authorization header
        String credentials = maxioConfig.getKey() + ":x";
        String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

        return webClient.post()
                .uri(endpoint)
                .header("Authorization", "Basic " + encodedAuth)
                .header("Content-Type", "application/json")
                .bodyValue(requestWrapper)
                .retrieve()
                .onStatus(
                        status -> status.is4xxClientError() || status.is5xxServerError(),
                        clientResponse -> clientResponse.bodyToMono(String.class)
                                .defaultIfEmpty("")
                                .flatMap(body -> {
                                    var statusCode = clientResponse.statusCode();
                                    String message = "Error creating invoice in Maxio/Chargify (" + statusCode.value() + "): " + body;
                                    return Mono.error(new org.springframework.web.server.ResponseStatusException(
                                            HttpStatus.valueOf(statusCode.value()), message));
                                })
                )
                .bodyToMono(String.class)
                .flatMap(response -> {
                    try {
                        ObjectMapper mapper = new ObjectMapper();
                        MaxioInvoiceCreationResponse creationResponse = mapper.readValue(response, MaxioInvoiceCreationResponse.class);

                        return Mono.just(new ApiResponseWrapper(
                                "Invoice created successfully",
                                HttpStatus.CREATED.value(),
                                creationResponse
                        ));
                    } catch (Exception e) {
                        return Mono.error(new RuntimeException("Failed to parse invoice creation response", e));
                    }
                });
    }

    @Override
    public Mono<ApiResponseWrapper> createRefund(String invoiceId, MaxioRefundRequest refundRequest) {
        return maxioWebClientUtil.get(maxioConfig.getRetrieveInvoice(), WebhookEventsResponse.class, null, null, invoiceId)
                .flatMap(response -> {
                    Long transactionId = response.getEvents().stream()
                            .filter(event -> "apply_payment".equals(event.getEventType()))
                            .findFirst()
                            .map(event -> event.getEventData().getTransactionId())
                            .orElse(null);
                    log.info(String.valueOf(transactionId));

                    if (transactionId == null) {
                        return Mono.error(new RuntimeException("Transaction ID not found in webhook events"));
                    }
                    refundRequest.getRefund().setPaymentId(transactionId);

                    return maxioWebClientUtil.post(maxioConfig.getCreateRefund(),
                            refundRequest,
                            MaxioRefundInvoice.class,
                            null,
                            invoiceId);
                })
                .flatMap(refundInvoice -> Mono.just(new ApiResponseWrapper(
                        "Refund created successfully",
                        HttpStatus.OK.value(),
                        refundInvoice
                )))
                .onErrorResume(error -> Mono.just(new ApiResponseWrapper(
                        "Failed to create refund: " + error.getMessage(),
                        HttpStatus.INTERNAL_SERVER_ERROR.value(),
                        null
                )));
    }

    @Override
        public Mono<ResponseEntity<byte[]>> downloadInvoicePdf(String invoiceId) {
                String endpoint = maxioConfig.getDownloadInvoiceEndpoint()
                                .replace("{invoiceId}", invoiceId);

        String credentials = maxioConfig.getKey() + ":x";
        String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

        return webClient.get()
                .uri(endpoint)
                .header("Authorization", "Basic " + encodedAuth)
                .retrieve()
                .onStatus(
                        status -> status.is4xxClientError() || status.is5xxServerError(),
                        clientResponse -> clientResponse.bodyToMono(String.class)
                                .defaultIfEmpty("")
                                .flatMap(body -> {
                                    var statusCode = clientResponse.statusCode();
                                    String message = "Error downloading invoice from Maxio/Chargify (" + statusCode.value() + "): " + body;
                                    return Mono.error(new org.springframework.web.server.ResponseStatusException(
                                            HttpStatus.valueOf(statusCode.value()), message));
                                })
                )
                .bodyToMono(byte[].class)
                .map(bytes -> {
                    return ResponseEntity.ok()
                            .header(HttpHeaders.CONTENT_DISPOSITION,
                                    "attachment; filename=invoice-" + invoiceId + ".pdf")
                            .contentType(MediaType.APPLICATION_PDF)
                            .body(bytes);
                });
    }

}
