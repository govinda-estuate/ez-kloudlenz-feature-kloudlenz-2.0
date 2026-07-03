package com.lenz.kloud.service.maxio.impl;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lenz.kloud.config.MaxioConfig;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.invoice.MaxioInvoiceSimplified;
import com.lenz.kloud.dto.maxio.payment.*;
import com.lenz.kloud.resilience.ResilienceEnabledService;
import com.lenz.kloud.resilience.ResilienceFallbacks;
import com.lenz.kloud.service.maxio.MaxioPaymentService;
import com.lenz.kloud.util.zuora.WebClientUtil;
import com.lenz.kloud.util.zuora.ZuoraResponseParser;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.retry.Retry;
import io.netty.resolver.DefaultAddressResolverGroup;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;
import reactor.netty.http.client.HttpClient;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class MaxioPaymentServiceImpl extends ResilienceEnabledService implements MaxioPaymentService {

        private final MaxioConfig maxioConfig;
        private final WebClient webClient;
        private final MaxioInvoiceServiceImpl maxioInvoiceService;

        public MaxioPaymentServiceImpl(ResilienceFallbacks fallbacks,
                        RateLimiter rateLimiter,
                        CircuitBreaker circuitBreaker,
                        Retry retry,
                        WebClientUtil webClientUtil,
                        ZuoraResponseParser responseParser,
                        MaxioConfig maxioConfig,
                        MaxioInvoiceServiceImpl maxioInvoiceService) {
                super(webClientUtil, responseParser, fallbacks, rateLimiter, circuitBreaker, retry);
                this.maxioConfig = maxioConfig;
                this.maxioInvoiceService = maxioInvoiceService;

                // Create HttpClient with custom DNS resolver to handle DNS resolution issues
                HttpClient httpClient = HttpClient.create()
                                .resolver(DefaultAddressResolverGroup.INSTANCE);

                this.webClient = WebClient.builder()
                                .baseUrl(maxioConfig.getBaseUrl())
                                .clientConnector(new ReactorClientHttpConnector(httpClient))
                                .build();
        }

        public Mono<ApiResponseWrapper> getPayments(String customerId) {
                // customerId is the Maxio customer ID
                String credentials = maxioConfig.getKey() + ":x";
                String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

                return webClient.get()
                                .uri(uriBuilder -> uriBuilder
                                                .path(maxioConfig.getTransactionEndpoint())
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
                                                                        String message = "Error from Maxio/Chargify ("
                                                                                        + statusCode.value() + "): "
                                                                                        + body;
                                                                        return Mono.error(
                                                                                        new org.springframework.web.server.ResponseStatusException(
                                                                                                        HttpStatus.valueOf(
                                                                                                                        statusCode.value()),
                                                                                                        message));
                                                                }))
                                .bodyToMono(String.class)
                                .flatMap(response -> {
                                        ObjectMapper mapper = new ObjectMapper();
                                        try {
                                                // Parse customer ID as Long for comparison
                                                Long customerIdLong = Long.parseLong(customerId);

                                                // Maxio returns a direct array of transaction wrappers
                                                List<MaxioTransactionWrapper> allTransactions = mapper.readValue(
                                                                response,
                                                                new TypeReference<List<MaxioTransactionWrapper>>() {
                                                                });

                                                // Filter transactions by customer_id
                                                List<MaxioTransactionWrapper> filteredTransactions = allTransactions
                                                                .stream()
                                                                .filter(wrapper -> wrapper.getTransaction() != null &&
                                                                                customerIdLong.equals(wrapper
                                                                                                .getTransaction()
                                                                                                .getCustomerId()))
                                                                .collect(Collectors.toList());

                                                log.info("Filtered {} transactions for customer {} out of {} total transactions",
                                                                filteredTransactions.size(), customerId,
                                                                allTransactions.size());

                                                return Mono.just(new ApiResponseWrapper(
                                                                "Payments retrieved successfully",
                                                                HttpStatus.OK.value(),
                                                                filteredTransactions));
                                        } catch (NumberFormatException e) {
                                                log.error("Invalid customer ID format: {}", customerId, e);
                                                return Mono.error(new RuntimeException(
                                                                "Invalid customer ID format: " + customerId, e));
                                        } catch (Exception e) {
                                                log.error("Failed to parse Maxio payments response", e);
                                                return Mono.error(new RuntimeException(
                                                                "Failed to parse Maxio payments response", e));
                                        }
                                })
                                .onErrorResume(e -> {
                                        log.error("Error fetching payments for customer: {}", customerId, e);
                                        return Mono.just(new ApiResponseWrapper(
                                                        "Failed to fetch payments: " + e.getMessage(),
                                                        HttpStatus.INTERNAL_SERVER_ERROR.value(),
                                                        null));
                                });
        }

        public Mono<ApiResponseWrapper> createPaymentProfile(PaymentProfileRequest request) {
                String credentials = maxioConfig.getKey() + ":x";
                String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

                return webClient.post()
                                .uri(maxioConfig.getPaymentProfileEndpoint())
                                .header("Authorization", "Basic " + encodedAuth)
                                .contentType(MediaType.APPLICATION_JSON)
                                .accept(MediaType.APPLICATION_JSON)
                                .bodyValue(request)
                                .retrieve()
                                .onStatus(
                                                status -> status.is4xxClientError() || status.is5xxServerError(),
                                                clientResponse -> clientResponse.bodyToMono(String.class)
                                                                .defaultIfEmpty("")
                                                                .flatMap(body -> {
                                                                        var statusCode = clientResponse.statusCode();
                                                                        String message = "Error from Maxio/Chargify ("
                                                                                        + statusCode.value() + "): "
                                                                                        + body;
                                                                        log.error("Error creating payment profile: {} - {}",
                                                                                        statusCode, body);
                                                                        return Mono.error(
                                                                                        new org.springframework.web.server.ResponseStatusException(
                                                                                                        HttpStatus.valueOf(
                                                                                                                        statusCode.value()),
                                                                                                        message));
                                                                }))
                                .bodyToMono(PaymentProfileResponse.class)
                                .flatMap(response -> {
                                        log.info("Payment profile created successfully for customer: {}",
                                                        request.getPaymentProfile().getCustomerId());
                                        return Mono.just(new ApiResponseWrapper(
                                                        "Payment profile created successfully",
                                                        HttpStatus.OK.value(),
                                                        response));
                                })
                                .onErrorResume(e -> {
                                        log.error("Error creating payment profile: {}", e.getMessage(), e);
                                        return Mono.just(new ApiResponseWrapper(
                                                        "Failed to create payment profile: " + e.getMessage(),
                                                        HttpStatus.INTERNAL_SERVER_ERROR.value(),
                                                        null));
                                });
        }

        public Mono<ApiResponseWrapper> getPaymentProfiles(String customerId) {
                String credentials = maxioConfig.getKey() + ":x";
                String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

                return webClient.get()
                                .uri(uriBuilder -> uriBuilder
                                                .path(maxioConfig.getPaymentProfileEndpoint())
                                                .queryParam("customer_id", customerId)
                                                .queryParam("page", 1)
                                                .queryParam("per_page", 50)
                                                .build())
                                .header("Authorization", "Basic " + encodedAuth)
                                .accept(MediaType.APPLICATION_JSON)
                                .retrieve()
                                .onStatus(
                                                status -> status.is4xxClientError() || status.is5xxServerError(),
                                                clientResponse -> clientResponse.bodyToMono(String.class)
                                                                .defaultIfEmpty("")
                                                                .flatMap(body -> {
                                                                        var statusCode = clientResponse.statusCode();
                                                                        String message = "Error from Maxio/Chargify ("
                                                                                        + statusCode.value() + "): "
                                                                                        + body;
                                                                        log.error("Error fetching payment profiles: {} - {}",
                                                                                        statusCode, body);
                                                                        return Mono.error(
                                                                                        new org.springframework.web.server.ResponseStatusException(
                                                                                                        HttpStatus.valueOf(
                                                                                                                        statusCode.value()),
                                                                                                        message));
                                                                }))
                                .bodyToMono(String.class)
                                .flatMap(response -> {
                                        ObjectMapper mapper = new ObjectMapper();
                                        try {
                                                List<PaymentProfilesListResponse> wrappers = mapper.readValue(
                                                                response,
                                                                new TypeReference<List<PaymentProfilesListResponse>>() {
                                                                });

                                                List<PaymentProfilesListResponse.PaymentProfile> profiles = wrappers
                                                                .stream()
                                                                .map(PaymentProfilesListResponse::getPaymentProfile)
                                                                .filter(Objects::nonNull)
                                                                .collect(Collectors.toList());

                                                log.info("Retrieved {} payment profiles for customer: {}",
                                                                profiles.size(), customerId);
                                                return Mono.just(new ApiResponseWrapper(
                                                                "Payment profiles retrieved successfully",
                                                                HttpStatus.OK.value(),
                                                                profiles));
                                        } catch (Exception e) {
                                                log.error("Failed to parse payment profiles response", e);
                                                return Mono.error(new RuntimeException(
                                                                "Failed to parse payment profiles response", e));
                                        }
                                })
                                .onErrorResume(e -> {
                                        log.error("Error fetching payment profiles for customer: {}", customerId, e);
                                        return Mono.just(new ApiResponseWrapper(
                                                        "Failed to fetch payment profiles: " + e.getMessage(),
                                                        HttpStatus.INTERNAL_SERVER_ERROR.value(),
                                                        null));
                                });
        }

        public Mono<ApiResponseWrapper> getInvoices(String customerId) {
                return maxioInvoiceService.getInvoices(customerId);
        }

        public Mono<ApiResponseWrapper> makePayment(MakePaymentRequest request) {
                String credentials = maxioConfig.getKey() + ":x";
                String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

                return webClient.post()
                                .uri(maxioConfig.getPaymentEndpoint())
                                .header("Authorization", "Basic " + encodedAuth)
                                .contentType(MediaType.APPLICATION_JSON)
                                .accept(MediaType.APPLICATION_JSON)
                                .bodyValue(request)
                                .retrieve()
                                .onStatus(
                                                status -> status.is4xxClientError() || status.is5xxServerError(),
                                                clientResponse -> clientResponse.bodyToMono(String.class)
                                                                .defaultIfEmpty("")
                                                                .flatMap(body -> {
                                                                        var statusCode = clientResponse.statusCode();
                                                                        String message = "Error from Maxio/Chargify ("
                                                                                        + statusCode.value() + "): "
                                                                                        + body;
                                                                        log.error("Error making payment: {} - {}",
                                                                                        statusCode, body);
                                                                        return Mono.error(
                                                                                        new org.springframework.web.server.ResponseStatusException(
                                                                                                        HttpStatus.valueOf(
                                                                                                                        statusCode.value()),
                                                                                                        message));
                                                                }))
                                .bodyToMono(MakePaymentResponse.class)
                                .flatMap(response -> {
                                        log.info("Payment processed successfully");

                                        // If Maxio doesn't return paid_invoices, build fallback from request
                                        if (response.getPaidInvoices() == null
                                                        || response.getPaidInvoices().isEmpty()) {
                                                List<MakePaymentResponse.PaidInvoice> paidInvoices = new ArrayList<>();
                                                if (request.getPayment() != null
                                                                && request.getPayment().getApplications() != null) {
                                                        for (MakePaymentRequest.Application app : request.getPayment()
                                                                        .getApplications()) {
                                                                MakePaymentResponse.PaidInvoice pi = new MakePaymentResponse.PaidInvoice();
                                                                pi.setInvoiceId(app.getInvoiceUid());
                                                                pi.setPaidAmount(app.getAmount());
                                                                pi.setStatus("paid");
                                                                paidInvoices.add(pi);
                                                        }
                                                        response.setPaidInvoices(paidInvoices);
                                                }
                                        }

                                        return Mono.just(new ApiResponseWrapper(
                                                        "Payment processed successfully",
                                                        HttpStatus.CREATED.value(),
                                                        response));
                                })
                                .onErrorResume(e -> {
                                        log.error("Error making payment: {}", e.getMessage(), e);
                                        return Mono.just(new ApiResponseWrapper(
                                                        "Failed to process payment: " + e.getMessage(),
                                                        HttpStatus.INTERNAL_SERVER_ERROR.value(),
                                                        null));
                                });
        }

        public Mono<ApiResponseWrapper> processCompositePayment(CompositePaymentRequest request) {
                log.info("Starting composite payment process for customer: {}", request.getCustomerId());

                CompositePaymentResponse compositeResponse = new CompositePaymentResponse();
                compositeResponse.setCustomerId(request.getCustomerId());

                return getInvoices(String.valueOf(request.getCustomerId()))
                                .flatMap(invoicesResponse -> {
                                        if (invoicesResponse.getStatusCode() != 200
                                                        || invoicesResponse.getData() == null) {
                                                compositeResponse.setMessage("Failed to fetch invoices");
                                                return Mono.just(new ApiResponseWrapper(
                                                                "Failed to fetch invoices",
                                                                500,
                                                                null));
                                        }

                                        @SuppressWarnings("unchecked")
                                        List<MaxioInvoiceSimplified> invoices = (List<MaxioInvoiceSimplified>) invoicesResponse
                                                        .getData();

                                        if (invoices.isEmpty()) {
                                                compositeResponse.setMessage("No invoices found for customer");
                                                return Mono.just(new ApiResponseWrapper(
                                                                "No invoices found",
                                                                404,
                                                                compositeResponse));
                                        }

                                        // Get unpaid invoices (exclude paid, draft, etc.)
                                        List<MaxioInvoiceSimplified> unpaidInvoices = invoices.stream()
                                                        .filter(inv -> "open".equalsIgnoreCase(inv.getStatus()) ||
                                                                        "past_due".equalsIgnoreCase(inv.getStatus()))
                                                        .filter(inv -> inv.getBalance() != null &&
                                                                        !inv.getBalance().equals("0") &&
                                                                        !inv.getBalance().equals("0.0") &&
                                                                        !inv.getBalance().equals("0.00"))
                                                        .collect(Collectors.toList());

                                        if (unpaidInvoices.isEmpty()) {
                                                compositeResponse.setMessage("No unpaid invoices found");
                                                return Mono.just(new ApiResponseWrapper(
                                                                "No unpaid invoices found",
                                                                404,
                                                                compositeResponse));
                                        }

                                        // If specific invoice_uid provided, use only that one, otherwise use all unpaid
                                        List<MaxioInvoiceSimplified> invoicesToPay = request.getInvoiceUid() != null
                                                        && !request.getInvoiceUid().isEmpty()
                                                                        ? unpaidInvoices.stream()
                                                                                        .filter(inv -> inv.getUid()
                                                                                                        .equals(request.getInvoiceUid()))
                                                                                        .collect(Collectors.toList())
                                                                        : unpaidInvoices;

                                        if (invoicesToPay.isEmpty()) {
                                                compositeResponse.setMessage(
                                                                "Specified invoice not found or not unpaid");
                                                return Mono.just(new ApiResponseWrapper(
                                                                "Invoice not found",
                                                                404,
                                                                compositeResponse));
                                        }

                                        return getPaymentProfiles(String.valueOf(request.getCustomerId()))
                                                        .flatMap(profilesResponse -> {
                                                                if (profilesResponse.getStatusCode() != 200
                                                                                || profilesResponse.getData() == null) {
                                                                        compositeResponse.setMessage(
                                                                                        "Failed to fetch payment profiles");
                                                                        return Mono.just(new ApiResponseWrapper(
                                                                                        "Failed to fetch payment profiles",
                                                                                        500,
                                                                                        null));
                                                                }

                                                                @SuppressWarnings("unchecked")
                                                                List<PaymentProfilesListResponse.PaymentProfile> profiles = (List<PaymentProfilesListResponse.PaymentProfile>) profilesResponse
                                                                                .getData();
                                                                compositeResponse.setPaymentProfiles(profiles);

                                                                if (profiles.isEmpty()) {
                                                                        compositeResponse.setMessage(
                                                                                        "No payment profiles found for customer");
                                                                        return Mono.just(new ApiResponseWrapper(
                                                                                        "No payment profiles found",
                                                                                        404,
                                                                                        compositeResponse));
                                                                }

                                                                PaymentProfilesListResponse.PaymentProfile activeProfile = profiles
                                                                                .stream()
                                                                                .filter(p -> p.getDisabled() == null
                                                                                                || !p.getDisabled())
                                                                                .findFirst()
                                                                                .orElse(profiles.get(0));

                                                                // Build payment applications for all unpaid invoices,
                                                                // capping at invoice balance to avoid overpay
                                                                List<MakePaymentRequest.Application> applications = invoicesToPay
                                                                                .stream()
                                                                                .map(inv -> {
                                                                                        String rawBalance = inv
                                                                                                        .getBalance() != null
                                                                                                                        ? inv.getBalance()
                                                                                                                        : "0";
                                                                                        BigDecimal balance = new BigDecimal(
                                                                                                        rawBalance);
                                                                                        BigDecimal requested = request
                                                                                                        .getAmount() != null
                                                                                                                        ? new BigDecimal(
                                                                                                                                        request.getAmount())
                                                                                                                        : balance;
                                                                                        BigDecimal appAmount = requested
                                                                                                        .min(balance); // avoid
                                                                                                                       // overpay
                                                                                                                       // per
                                                                                                                       // invoice

                                                                                        if (appAmount.compareTo(
                                                                                                        BigDecimal.ZERO) <= 0) {
                                                                                                return null; // skip
                                                                                                             // fully
                                                                                                             // paid or
                                                                                                             // zero
                                                                                        }

                                                                                        MakePaymentRequest.Application app = new MakePaymentRequest.Application();
                                                                                        app.setInvoiceUid(inv.getUid());
                                                                                        app.setAmount(appAmount
                                                                                                        .toPlainString());
                                                                                        return app;
                                                                                })
                                                                                .filter(Objects::nonNull)
                                                                                .collect(Collectors.toList());

                                                                // If no applications after filtering, all invoices are
                                                                // already paid
                                                                if (applications.isEmpty()) {
                                                                        compositeResponse.setMessage(
                                                                                        "All invoices are already paid");
                                                                        return Mono.just(new ApiResponseWrapper(
                                                                                        "All invoices are already paid",
                                                                                        200,
                                                                                        compositeResponse));
                                                                }

                                                                MakePaymentRequest paymentRequest = new MakePaymentRequest();
                                                                MakePaymentRequest.Payment payment = new MakePaymentRequest.Payment();
                                                                payment.setMemo(request.getMemo() != null
                                                                                ? request.getMemo()
                                                                                : "Auto payment for all unpaid invoices");

                                                                // Calculate total amount from applications (prevents
                                                                // overpay errors)
                                                                BigDecimal totalAmount = applications.stream()
                                                                                .map(app -> new BigDecimal(
                                                                                                app.getAmount()))
                                                                                .reduce(BigDecimal.ZERO,
                                                                                                BigDecimal::add);
                                                                payment.setAmount(totalAmount.toPlainString());
                                                                payment.setPaymentProfileId(activeProfile.getId());
                                                                payment.setApplications(applications);

                                                                paymentRequest.setPayment(payment);

                                                                return makePayment(paymentRequest)
                                                                                .map(paymentResponse -> {
                                                                                        MakePaymentResponse resolvedPayment = (MakePaymentResponse) paymentResponse
                                                                                                        .getData();

                                                                                        // If Maxio does not return
                                                                                        // paid_invoices, build a
                                                                                        // fallback list from the
                                                                                        // request
                                                                                        if (resolvedPayment == null) {
                                                                                                resolvedPayment = new MakePaymentResponse();
                                                                                        }
                                                                                        if (resolvedPayment
                                                                                                        .getPaidInvoices() == null
                                                                                                        || resolvedPayment
                                                                                                                        .getPaidInvoices()
                                                                                                                        .isEmpty()) {
                                                                                                List<MakePaymentResponse.PaidInvoice> paidInvoices = new ArrayList<>();
                                                                                                for (MakePaymentRequest.Application app : applications) {
                                                                                                        MakePaymentResponse.PaidInvoice pi = new MakePaymentResponse.PaidInvoice();
                                                                                                        pi.setInvoiceId(app
                                                                                                                        .getInvoiceUid());
                                                                                                        pi.setPaidAmount(
                                                                                                                        app.getAmount());
                                                                                                        pi.setStatus("paid");
                                                                                                        paidInvoices.add(
                                                                                                                        pi);
                                                                                                }
                                                                                                resolvedPayment.setPaidInvoices(
                                                                                                                paidInvoices);
                                                                                        }

                                                                                        if (paymentResponse
                                                                                                        .getStatusCode() == 201) {
                                                                                                compositeResponse
                                                                                                                .setPaymentResult(
                                                                                                                                resolvedPayment);
                                                                                                compositeResponse
                                                                                                                .setMessage("Payment processed successfully for "
                                                                                                                                + invoicesToPay.size()
                                                                                                                                + " invoice(s)");
                                                                                                return new ApiResponseWrapper(
                                                                                                                "Composite payment completed successfully",
                                                                                                                200,
                                                                                                                compositeResponse);
                                                                                        } else {
                                                                                                compositeResponse
                                                                                                                .setMessage("Payment failed: "
                                                                                                                                +
                                                                                                                                paymentResponse.getMessage());
                                                                                                return new ApiResponseWrapper(
                                                                                                                "Payment processing failed",
                                                                                                                paymentResponse.getStatusCode(),
                                                                                                                compositeResponse);
                                                                                        }
                                                                                });
                                                        });
                                })
                                .onErrorResume(error -> {
                                        log.error("Error in processCompositePayment: ", error);
                                        compositeResponse.setMessage("Error: " + error.getMessage());
                                        return Mono.just(new ApiResponseWrapper(
                                                        "Composite payment failed: " + error.getMessage(),
                                                        500,
                                                        compositeResponse));
                                });
        }

        /**
         * Get refunds for a customer by customerId.
         * Uses Maxio's transaction API with server-side filtering via 'kinds[]' parameter
         * to fetch only refund transactions, then filters by customerId client-side
         * since Maxio doesn't combine filters properly.
         * 
         * @param customerId The Maxio customer ID
         * @return ApiResponseWrapper containing a list of MaxioRefund objects
         */
        @Override
        public Mono<ApiResponseWrapper> getRefunds(String customerId) {
                String credentials = maxioConfig.getKey() + ":x";
                String encodedAuth = Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8));

                // Parse customerId once for filtering
                final Long customerIdLong;
                try {
                        customerIdLong = Long.parseLong(customerId);
                } catch (NumberFormatException e) {
                        log.error("Invalid customer ID format: {}", customerId);
                        return Mono.just(new ApiResponseWrapper(
                                        "Invalid customer ID format: " + customerId,
                                        HttpStatus.BAD_REQUEST.value(),
                                        null));
                }

                return webClient.get()
                                .uri(uriBuilder -> uriBuilder
                                                .path(maxioConfig.getTransactionEndpoint())
                                                .queryParam("kinds[]", "refund")  // Server-side filter for refunds only
                                                .queryParam("per_page", 200)      // Increase page size for efficiency
                                                .queryParam("direction", "desc")  // Most recent first
                                                .build())
                                .header("Authorization", "Basic " + encodedAuth)
                                .retrieve()
                                .onStatus(
                                                status -> status.is4xxClientError() || status.is5xxServerError(),
                                                clientResponse -> clientResponse.bodyToMono(String.class)
                                                                .defaultIfEmpty("")
                                                                .flatMap(body -> {
                                                                        var statusCode = clientResponse.statusCode();
                                                                        String message = "Error from Maxio/Chargify ("
                                                                                        + statusCode.value() + "): "
                                                                                        + body;
                                                                        return Mono.error(
                                                                                        new org.springframework.web.server.ResponseStatusException(
                                                                                                        HttpStatus.valueOf(
                                                                                                                        statusCode.value()),
                                                                                                        message));
                                                                }))
                                .bodyToMono(String.class)
                                .flatMap(response -> {
                                        ObjectMapper mapper = new ObjectMapper();
                                        try {
                                                // Maxio returns a direct array of transaction wrappers (already filtered by kinds[]=refund)
                                                List<MaxioTransactionWrapper> refundWrappers = mapper.readValue(
                                                                response,
                                                                new TypeReference<List<MaxioTransactionWrapper>>() {
                                                                });

                                                // Filter by customerId (Maxio doesn't combine customer_id with kinds[] properly)
                                                // Then convert to MaxioRefund objects
                                                List<MaxioRefund> refundTransactions = refundWrappers.stream()
                                                                .filter(wrapper -> wrapper.getTransaction() != null)
                                                                .map(MaxioTransactionWrapper::getTransaction)
                                                                .filter(tx -> customerIdLong.equals(tx.getCustomerId()))
                                                                .map(MaxioRefund::fromTransaction)
                                                                .collect(Collectors.toList());

                                                log.info("Retrieved {} refund transactions for customer {}",
                                                                refundTransactions.size(), customerId);

                                                return Mono.just(new ApiResponseWrapper(
                                                                "Refunds retrieved successfully",
                                                                HttpStatus.OK.value(),
                                                                refundTransactions));
                                        } catch (Exception e) {
                                                log.error("Failed to parse Maxio refunds response", e);
                                                return Mono.error(new RuntimeException(
                                                                "Failed to parse Maxio refunds response", e));
                                        }
                                })
                                .onErrorResume(e -> {
                                        log.error("Error fetching refunds for customer: {}", customerId, e);
                                        return Mono.just(new ApiResponseWrapper(
                                                        "Failed to fetch refunds: " + e.getMessage(),
                                                        HttpStatus.INTERNAL_SERVER_ERROR.value(),
                                                        null));
                                });
        }

}