package com.lenz.kloud.service.churn;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.churn.CustomerChurnMetricsDTO;
import com.lenz.kloud.dto.zuora.invoice.Invoice;
import com.lenz.kloud.dto.zuora.invoice.InvoiceResponse;
import com.lenz.kloud.dto.zuora.payment.Payment;
import com.lenz.kloud.dto.zuora.payment.PaymentResponse;
import com.lenz.kloud.dto.zuora.subscription.currentPlan.CurrentPlanResponse;
import com.lenz.kloud.dto.zuora.subscription.currentPlan.Subscription;
import com.lenz.kloud.entity.AccountCreation;
import com.lenz.kloud.repository.AccountRepository;
import com.lenz.kloud.service.maxio.MaxioInvoiceService;
import com.lenz.kloud.service.maxio.MaxioPaymentService;
import com.lenz.kloud.service.maxio.MaxioSubscriptionService;
import com.lenz.kloud.service.zuora.AccountService;
import com.lenz.kloud.service.zuora.InvoiceService;
import com.lenz.kloud.service.zuora.PaymentService;
import com.lenz.kloud.service.zuora.SubscriptionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;

/**
 * Service that aggregates data from existing billing/subscription/payment APIs
 * to build churn metrics for each user.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ChurnUserAggregationService {

    private final AccountRepository accountRepository;
    
    // Zuora services
    private final SubscriptionService zuoraSubscriptionService;
    private final PaymentService zuoraPaymentService;
    private final InvoiceService zuoraInvoiceService;
    private final AccountService zuoraAccountService;
    
    // Maxio services
    private final MaxioSubscriptionService maxioSubscriptionService;
    private final MaxioPaymentService maxioPaymentService;
    private final MaxioInvoiceService maxioInvoiceService;

    private static final String PLATFORM_ZUORA = "zuora";
    private static final String PLATFORM_MAXIO = "maxio";

    /**
     * Fetch all users and build churn metrics for each
     */
    public Flux<CustomerChurnMetricsDTO> aggregateAllUserMetrics() {
        log.info("Starting aggregation of churn metrics for all users");

        List<AccountCreation> allAccounts = accountRepository.findAll();
        log.info("Found {} accounts to analyze", allAccounts.size());

        return Flux.fromIterable(allAccounts)
                .delayElements(Duration.ofMillis(100)) // Rate limiting
                .flatMap(this::buildMetricsForAccount)
                .onErrorContinue((error, account) -> 
                    log.warn("Error processing account, continuing: {}", error.getMessage()));
    }

    /**
     * Build churn metrics for a single account
     */
    public Mono<CustomerChurnMetricsDTO> buildMetricsForAccount(AccountCreation account) {
        log.debug("Building metrics for account: {}", account.getUserEmail());

        String platform = account.getPlatform() != null ? account.getPlatform().toLowerCase() : PLATFORM_ZUORA;
        String accountId = account.getAccountId();

        if (accountId == null || accountId.isEmpty()) {
            log.warn("Account {} has no accountId, using default metrics", account.getUserEmail());
            return Mono.just(buildDefaultMetrics(account));
        }

        if (PLATFORM_MAXIO.equalsIgnoreCase(platform)) {
            return buildMetricsFromMaxio(account);
        } else {
            return buildMetricsFromZuora(account);
        }
    }

    /**
     * Build metrics from Zuora APIs
     */
    private Mono<CustomerChurnMetricsDTO> buildMetricsFromZuora(AccountCreation account) {
        String accountId = account.getAccountId();

        // Fetch subscription, payment, and invoice data in parallel
        Mono<ApiResponseWrapper> subscriptionMono = zuoraSubscriptionService.getCurrentPlan(accountId)
                .onErrorReturn(ApiResponseWrapper.builder().success(false).build());
        
        Mono<ApiResponseWrapper> paymentMono = zuoraPaymentService.getPayment(accountId)
                .onErrorReturn(ApiResponseWrapper.builder().success(false).build());
        
        Mono<ApiResponseWrapper> paymentMethodMono = zuoraPaymentService.getPaymentMethod(accountId)
                .onErrorReturn(ApiResponseWrapper.builder().success(false).build());
        
        Mono<ApiResponseWrapper> invoiceMono = zuoraInvoiceService.getInvoice(accountId)
                .onErrorReturn(ApiResponseWrapper.builder().success(false).build());

        return Mono.zip(subscriptionMono, paymentMono, paymentMethodMono, invoiceMono)
                .map(tuple -> {
                    ApiResponseWrapper subscriptionData = tuple.getT1();
                    ApiResponseWrapper paymentData = tuple.getT2();
                    ApiResponseWrapper paymentMethodData = tuple.getT3();
                    ApiResponseWrapper invoiceData = tuple.getT4();

                    return buildMetricsDTO(account, PLATFORM_ZUORA, 
                            subscriptionData, paymentData, paymentMethodData, invoiceData);
                })
                .onErrorReturn(buildDefaultMetrics(account));
    }

    /**
     * Build metrics from Maxio APIs
     */
    private Mono<CustomerChurnMetricsDTO> buildMetricsFromMaxio(AccountCreation account) {
        String accountId = account.getAccountId();

        // Fetch subscription, payment, and invoice data in parallel
        Mono<ApiResponseWrapper> subscriptionMono = maxioSubscriptionService.getSubscriptions(accountId)
                .onErrorReturn(ApiResponseWrapper.builder().success(false).build());
        
        Mono<ApiResponseWrapper> paymentMono = maxioPaymentService.getPayments(accountId)
                .onErrorReturn(ApiResponseWrapper.builder().success(false).build());
        
        Mono<ApiResponseWrapper> invoiceMono = maxioInvoiceService.getInvoices(accountId)
                .onErrorReturn(ApiResponseWrapper.builder().success(false).build());

        return Mono.zip(subscriptionMono, paymentMono, invoiceMono)
                .map(tuple -> {
                    ApiResponseWrapper subscriptionData = tuple.getT1();
                    ApiResponseWrapper paymentData = tuple.getT2();
                    ApiResponseWrapper invoiceData = tuple.getT3();

                    return buildMetricsDTO(account, PLATFORM_MAXIO, 
                            subscriptionData, paymentData, null, invoiceData);
                })
                .onErrorReturn(buildDefaultMetrics(account));
    }

    /**
     * Build CustomerChurnMetricsDTO from API responses
     */
    @SuppressWarnings("unchecked")
    private CustomerChurnMetricsDTO buildMetricsDTO(
            AccountCreation account,
            String platform,
            ApiResponseWrapper subscriptionData,
            ApiResponseWrapper paymentData,
            ApiResponseWrapper paymentMethodData,
            ApiResponseWrapper invoiceData) {

        CustomerChurnMetricsDTO.CustomerChurnMetricsDTOBuilder builder = CustomerChurnMetricsDTO.builder()
                .customerEmail(account.getUserEmail())
                .customerId(account.getAccountId())
                .billingPlatform(platform);

        // Extract subscription metrics
        if (subscriptionData != null && subscriptionData.isSuccess() && subscriptionData.getData() != null) {
            extractSubscriptionMetrics(builder, subscriptionData.getData());
        }

        // Extract payment metrics
        if (paymentData != null && paymentData.isSuccess() && paymentData.getData() != null) {
            extractPaymentMetrics(builder, paymentData.getData());
        }

        // Extract payment method info
        if (paymentMethodData != null && paymentMethodData.isSuccess() && paymentMethodData.getData() != null) {
            builder.hasPaymentMethodOnFile(true);
        } else {
            builder.hasPaymentMethodOnFile(false);
        }

        // Extract invoice metrics
        if (invoiceData != null && invoiceData.isSuccess() && invoiceData.getData() != null) {
            extractInvoiceMetrics(builder, invoiceData.getData());
        }

        // Set default values for metrics we can't get from billing APIs
        setDefaultEngagementMetrics(builder);

        return builder.build();
    }

    /**
     * Extract subscription-related metrics
     */
    @SuppressWarnings("unchecked")
    private void extractSubscriptionMetrics(CustomerChurnMetricsDTO.CustomerChurnMetricsDTOBuilder builder, Object data) {
        try {
            // Handle typed CurrentPlanResponse DTO from Zuora
            if (data instanceof CurrentPlanResponse currentPlanResponse) {
                List<Subscription> subscriptions = currentPlanResponse.getSubscriptions();
                if (subscriptions != null && !subscriptions.isEmpty()) {
                    // Find the first active subscription
                    Subscription activeSub = subscriptions.stream()
                            .filter(s -> "Active".equalsIgnoreCase(s.getStatus()))
                            .findFirst()
                            .orElse(subscriptions.get(0));

                    builder.subscriptionId(activeSub.getId());

                    // Get renewal date from term end date
                    if (activeSub.getTermEndDate() != null) {
                        try {
                            LocalDate endDate = LocalDate.parse(activeSub.getTermEndDate().substring(0, 10));
                            long daysUntilRenewal = ChronoUnit.DAYS.between(LocalDate.now(), endDate);
                            builder.daysUntilRenewal((int) Math.max(0, daysUntilRenewal));
                        } catch (Exception e) {
                            log.debug("Could not parse termEndDate: {}", activeSub.getTermEndDate());
                        }
                    }

                    // Get MRR for monthly spend
                    if (activeSub.getContractedMrr() != null) {
                        builder.monthlySpend(activeSub.getContractedMrr());
                    }

                    // Check for downgrade (if current term type indicates change)
                    String status = activeSub.getStatus();
                    if ("Suspended".equalsIgnoreCase(status) || "Cancelled".equalsIgnoreCase(status)) {
                        builder.hasRecentDowngrade(true);
                    }
                    
                    log.debug("Subscription metrics: id={}, mrr={}, daysUntilRenewal set", 
                            activeSub.getId(), activeSub.getContractedMrr());
                }
                return;
            }
            
            // Fallback: Handle as generic Map for other response types
            if (data instanceof Map) {
                Map<String, Object> subData = (Map<String, Object>) data;
                
                // Try to get subscription ID
                Object subscriptionId = subData.get("subscriptionId");
                if (subscriptionId == null) subscriptionId = subData.get("id");
                if (subscriptionId != null) {
                    builder.subscriptionId(subscriptionId.toString());
                }

                // Try to get renewal date
                Object termEndDate = subData.get("termEndDate");
                if (termEndDate != null) {
                    try {
                        LocalDate endDate = LocalDate.parse(termEndDate.toString().substring(0, 10));
                        long daysUntilRenewal = ChronoUnit.DAYS.between(LocalDate.now(), endDate);
                        builder.daysUntilRenewal((int) Math.max(0, daysUntilRenewal));
                    } catch (Exception e) {
                        log.debug("Could not parse termEndDate: {}", termEndDate);
                    }
                }

                // Try to get monthly spend
                Object mrr = subData.get("mrr");
                if (mrr != null) {
                    try {
                        builder.monthlySpend(new BigDecimal(mrr.toString()));
                    } catch (Exception e) {
                        log.debug("Could not parse mrr: {}", mrr);
                    }
                }

                // Check for downgrade
                Object status = subData.get("status");
                if (status != null && ("downgraded".equalsIgnoreCase(status.toString()) ||
                                       "Suspended".equalsIgnoreCase(status.toString()))) {
                    builder.hasRecentDowngrade(true);
                }
            } else if (data instanceof List) {
                // Handle list of subscriptions - use first active one
                List<?> subs = (List<?>) data;
                if (!subs.isEmpty() && subs.get(0) instanceof Map) {
                    extractSubscriptionMetrics(builder, subs.get(0));
                }
            }
        } catch (Exception e) {
            log.warn("Error extracting subscription metrics: {}", e.getMessage());
        }
    }

    /**
     * Extract payment-related metrics
     */
    @SuppressWarnings("unchecked")
    private void extractPaymentMetrics(CustomerChurnMetricsDTO.CustomerChurnMetricsDTOBuilder builder, Object data) {
        try {
            log.debug("Extracting payment metrics from data type: {}", data != null ? data.getClass().getName() : "null");
            
            // Handle typed PaymentResponse DTO from Zuora
            if (data instanceof PaymentResponse paymentResponse) {
                List<Payment> payments = paymentResponse.getPayments();
                log.debug("PaymentResponse detected with {} payments", payments != null ? payments.size() : 0);
                
                if (payments != null && !payments.isEmpty()) {
                    int consecutiveFailures = 0;
                    LocalDate lastSuccessfulPayment = null;
                    int totalErrorPayments = 0;

                    for (Payment payment : payments) {
                        String status = payment.getStatus();
                        String effectiveDate = payment.getEffectiveDate();
                        log.debug("Payment {} - status: {}, date: {}", payment.getPaymentNumber(), status, effectiveDate);

                        // Zuora payment statuses: Processed, Error, Voided, Canceled
                        if ("Error".equalsIgnoreCase(status) || "Voided".equalsIgnoreCase(status)) {
                            if (lastSuccessfulPayment == null) {
                                // Count consecutive failures before finding a success
                                consecutiveFailures++;
                            }
                            totalErrorPayments++;
                            log.info("Found payment with Error/Voided status: {}", payment.getPaymentNumber());
                        } else if ("Processed".equalsIgnoreCase(status)) {
                            if (effectiveDate != null && lastSuccessfulPayment == null) {
                                try {
                                    lastSuccessfulPayment = LocalDate.parse(effectiveDate.substring(0, 10));
                                } catch (Exception e) {
                                    log.debug("Could not parse payment date: {}", effectiveDate);
                                }
                            }
                        }
                    }

                    builder.consecutivePaymentFailures(consecutiveFailures);
                    
                    if (lastSuccessfulPayment != null) {
                        long daysSince = ChronoUnit.DAYS.between(lastSuccessfulPayment, LocalDate.now());
                        builder.daysSinceLastPayment((int) daysSince);
                        log.info("Last successful payment {} days ago", daysSince);
                    } else if (!payments.isEmpty()) {
                        // No successful payment found - check first payment's date as reference
                        String firstDate = payments.get(0).getEffectiveDate();
                        if (firstDate != null) {
                            try {
                                LocalDate firstPaymentDate = LocalDate.parse(firstDate.substring(0, 10));
                                long daysSince = ChronoUnit.DAYS.between(firstPaymentDate, LocalDate.now());
                                builder.daysSinceLastPayment((int) daysSince);
                            } catch (Exception ignored) {}
                        }
                    }
                    
                    log.info("Payment metrics extracted: consecutiveFailures={}, totalErrorPayments={}", 
                            consecutiveFailures, totalErrorPayments);
                }
                return;
            }
            
            // Fallback: Handle as generic Map for other response types
            if (data instanceof Map) {
                Map<String, Object> payData = (Map<String, Object>) data;
                
                // Try to get last payment date
                Object paymentDate = payData.get("effectiveDate");
                if (paymentDate == null) {
                    paymentDate = payData.get("transactionDate");
                }
                if (paymentDate != null) {
                    try {
                        LocalDate lastPayment = LocalDate.parse(paymentDate.toString().substring(0, 10));
                        long daysSince = ChronoUnit.DAYS.between(lastPayment, LocalDate.now());
                        builder.daysSinceLastPayment((int) daysSince);
                    } catch (Exception e) {
                        log.debug("Could not parse payment date: {}", paymentDate);
                    }
                }

                // Check for payment failures
                Object status = payData.get("status");
                if (status != null && ("Error".equalsIgnoreCase(status.toString()) || 
                                       "failed".equalsIgnoreCase(status.toString()))) {
                    builder.consecutivePaymentFailures(1);
                }
            } else if (data instanceof List) {
                // Handle list of payments - analyze payment history
                List<?> payments = (List<?>) data;
                int consecutiveFailures = 0;
                LocalDate lastSuccessfulPayment = null;

                for (Object payment : payments) {
                    if (payment instanceof Map) {
                        Map<String, Object> paymentMap = (Map<String, Object>) payment;
                        Object status = paymentMap.get("status");
                        Object date = paymentMap.get("effectiveDate");
                        if (date == null) date = paymentMap.get("transactionDate");

                        if (status != null && ("Error".equalsIgnoreCase(status.toString()) ||
                                               "failed".equalsIgnoreCase(status.toString()))) {
                            consecutiveFailures++;
                        } else {
                            if (date != null && lastSuccessfulPayment == null) {
                                try {
                                    lastSuccessfulPayment = LocalDate.parse(date.toString().substring(0, 10));
                                } catch (Exception ignored) {}
                            }
                            break; // Found successful payment, stop counting failures
                        }
                    }
                }

                builder.consecutivePaymentFailures(consecutiveFailures);
                if (lastSuccessfulPayment != null) {
                    long daysSince = ChronoUnit.DAYS.between(lastSuccessfulPayment, LocalDate.now());
                    builder.daysSinceLastPayment((int) daysSince);
                }
            }
        } catch (Exception e) {
            log.warn("Error extracting payment metrics: {}", e.getMessage());
        }
    }

    /**
     * Extract invoice-related metrics
     */
    @SuppressWarnings("unchecked")
    private void extractInvoiceMetrics(CustomerChurnMetricsDTO.CustomerChurnMetricsDTOBuilder builder, Object data) {
        try {
            BigDecimal totalRevenue = BigDecimal.ZERO;
            int unpaidInvoices = 0;

            // Handle typed InvoiceResponse DTO from Zuora
            if (data instanceof InvoiceResponse invoiceResponse) {
                List<Invoice> invoices = invoiceResponse.getInvoices();
                if (invoices != null && !invoices.isEmpty()) {
                    for (Invoice invoice : invoices) {
                        // Sum up invoice amounts for revenue calculation
                        if (invoice.getAmount() != null) {
                            totalRevenue = totalRevenue.add(invoice.getAmount());
                        }

                        // Count unpaid invoices (balance > 0 means unpaid)
                        if (invoice.getBalance() != null && 
                            invoice.getBalance().compareTo(BigDecimal.ZERO) > 0) {
                            unpaidInvoices++;
                        }
                        
                        // Also check status for Draft or Posted with balance
                        String status = invoice.getStatus();
                        if ("Draft".equalsIgnoreCase(status)) {
                            unpaidInvoices++;
                        }
                    }

                    // Use average as monthly spend estimate if not already set
                    if (!invoices.isEmpty()) {
                        BigDecimal avgMonthly = totalRevenue.divide(
                                BigDecimal.valueOf(Math.max(1, invoices.size())), 
                                2, RoundingMode.HALF_UP);
                        builder.monthlySpend(avgMonthly);
                    }

                    // Unpaid invoices contribute to payment issues
                    if (unpaidInvoices > 0) {
                        builder.consecutivePaymentFailures(unpaidInvoices);
                        log.debug("Found {} unpaid invoices", unpaidInvoices);
                    }
                    
                    log.debug("Invoice metrics: totalRevenue={}, unpaidInvoices={}", 
                            totalRevenue, unpaidInvoices);
                }
                return;
            }

            // Fallback: Handle as generic List/Map
            if (data instanceof List) {
                List<?> invoices = (List<?>) data;
                for (Object invoice : invoices) {
                    if (invoice instanceof Map) {
                        Map<String, Object> invMap = (Map<String, Object>) invoice;
                        
                        // Sum up invoice amounts for revenue calculation
                        Object amount = invMap.get("amount");
                        if (amount != null) {
                            try {
                                totalRevenue = totalRevenue.add(new BigDecimal(amount.toString()));
                            } catch (Exception ignored) {}
                        }

                        // Count unpaid invoices by checking balance
                        Object balance = invMap.get("balance");
                        if (balance != null) {
                            try {
                                BigDecimal bal = new BigDecimal(balance.toString());
                                if (bal.compareTo(BigDecimal.ZERO) > 0) {
                                    unpaidInvoices++;
                                }
                            } catch (Exception ignored) {}
                        }
                        
                        // Also check status
                        Object status = invMap.get("status");
                        if (status != null && 
                            ("unpaid".equalsIgnoreCase(status.toString()) || 
                             "overdue".equalsIgnoreCase(status.toString()) ||
                             "Draft".equalsIgnoreCase(status.toString()))) {
                            unpaidInvoices++;
                        }
                    }
                }

                // Use total revenue as proxy for monthly spend if not set
                if (!invoices.isEmpty()) {
                    BigDecimal avgMonthly = totalRevenue.divide(
                            BigDecimal.valueOf(Math.max(1, invoices.size())), 
                            2, RoundingMode.HALF_UP);
                    builder.monthlySpend(avgMonthly);
                }

                // Unpaid invoices contribute to payment failure count
                if (unpaidInvoices > 0) {
                    builder.consecutivePaymentFailures(unpaidInvoices);
                }
            }
        } catch (Exception e) {
            log.warn("Error extracting invoice metrics: {}", e.getMessage());
        }
    }

    /**
     * Set default engagement metrics (would need separate analytics system to get real data)
     */
    private void setDefaultEngagementMetrics(CustomerChurnMetricsDTO.CustomerChurnMetricsDTOBuilder builder) {
        // These would ideally come from an analytics/telemetry system
        // For now, set reasonable defaults that indicate moderate engagement
        builder.daysSinceLastLogin(7)
               .loginFrequencyLast30Days(10)
               .featureAdoptionRate(new BigDecimal("50"))
               .currentUsageLevel(new BigDecimal("60"))
               .usageDeclinePercentage(BigDecimal.ZERO)
               .openSupportTicketCount(0)
               .averageResolutionTime(0);
    }

    /**
     * Build default metrics when APIs fail or data is missing
     */
    private CustomerChurnMetricsDTO buildDefaultMetrics(AccountCreation account) {
        return CustomerChurnMetricsDTO.builder()
                .customerEmail(account.getUserEmail())
                .customerId(account.getAccountId())
                .subscriptionId(null)
                .billingPlatform(account.getPlatform() != null ? account.getPlatform() : "unknown")
                .consecutivePaymentFailures(0)
                .daysSinceLastPayment(0)
                .hasPaymentMethodOnFile(true)
                .usageDeclinePercentage(BigDecimal.ZERO)
                .currentUsageLevel(new BigDecimal("50"))
                .daysSinceLastLogin(7)
                .loginFrequencyLast30Days(10)
                .featureAdoptionRate(new BigDecimal("50"))
                .daysUntilRenewal(30)
                .hasRecentDowngrade(false)
                .cancelledFeaturesCount(0)
                .monthlySpend(BigDecimal.ZERO)
                .openSupportTicketCount(0)
                .averageResolutionTime(0)
                .build();
    }

    /**
     * Get metrics for a single user by email
     */
    public Mono<CustomerChurnMetricsDTO> getMetricsForUser(String email) {
        return Mono.justOrEmpty(accountRepository.findFirstByUserEmail(email))
                .flatMap(this::buildMetricsForAccount)
                .switchIfEmpty(Mono.error(new RuntimeException("User not found: " + email)));
    }
}
