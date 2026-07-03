package com.lenz.kloud.dto.churn;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * DTO for churn risk analysis results.
 * Contains the calculated risk score and breakdown by category.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChurnRiskAnalysisDTO {

    private String customerEmail;
    private String customerId;
    private String subscriptionId;
    private String billingPlatform;

    // Risk scores
    private BigDecimal overallRiskScore;
    private RiskLevel riskLevel;
    private BigDecimal churnProbability;

    // Risk breakdown by category
    private RiskFactors riskFactors;

    // Recommendations
    private List<String> recommendations;
    private List<String> actionItems;

    // Metadata
    private LocalDateTime analyzedAt;
    private String modelVersion;

    /**
     * Risk level categories
     */
    public enum RiskLevel {
        LOW,      // 0-30 risk score
        MEDIUM,   // 31-60 risk score
        HIGH,     // 61-80 risk score
        CRITICAL  // 81-100 risk score
    }

    /**
     * Detailed risk factor breakdown
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RiskFactors {
        private BigDecimal paymentRisk;
        private BigDecimal usageRisk;
        private BigDecimal engagementRisk;
        private BigDecimal subscriptionRisk;
        private BigDecimal supportRisk;

        private String paymentRiskReason;
        private String usageRiskReason;
        private String engagementRiskReason;
        private String subscriptionRiskReason;
        private String supportRiskReason;

        private Map<String, BigDecimal> detailedScores;
    }
}
