package com.lenz.kloud.dto.churn;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

/**
 * DTO for customer churn metrics input.
 * Contains all the metrics needed to calculate churn risk.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerChurnMetricsDTO {

    @NotBlank(message = "Customer email is required")
    @Email(message = "Invalid email format")
    private String customerEmail;

    private String customerId;
    private String subscriptionId;
    private String billingPlatform;

    // Payment metrics
    @Builder.Default
    private Integer consecutivePaymentFailures = 0;
    @Builder.Default
    private Integer daysSinceLastPayment = 0;
    @Builder.Default
    private Integer totalPaymentFailures = 0;
    @Builder.Default
    private Boolean hasPaymentMethodOnFile = true;

    // Usage metrics
    @Builder.Default
    private BigDecimal usageDeclinePercentage = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal currentUsageLevel = BigDecimal.ZERO;
    @Builder.Default
    private BigDecimal previousUsageLevel = BigDecimal.ZERO;

    // Engagement metrics
    @Builder.Default
    private Integer daysSinceLastLogin = 0;
    @Builder.Default
    private Integer loginFrequencyLast30Days = 0;
    @Builder.Default
    private BigDecimal featureAdoptionRate = BigDecimal.ZERO;

    // Subscription metrics
    @Builder.Default
    private Integer daysUntilRenewal = 0;
    @Builder.Default
    private Boolean hasRecentDowngrade = false;
    @Builder.Default
    private Integer cancelledFeaturesCount = 0;
    @Builder.Default
    private BigDecimal monthlySpend = BigDecimal.ZERO;
    @Builder.Default
    private Integer contractLength = 12;

    // Support metrics
    @Builder.Default
    private Integer openSupportTicketCount = 0;
    @Builder.Default
    private Integer resolvedTicketCount = 0;
    @Builder.Default
    private Integer averageResolutionTime = 0;
}
