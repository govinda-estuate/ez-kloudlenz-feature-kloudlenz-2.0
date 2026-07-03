package com.lenz.kloud.dto.churn;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * DTO for churn dashboard data.
 * Contains aggregated metrics for the admin dashboard.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChurnDashboardDTO {

    private OverallMetrics overallMetrics;
    private RiskDistribution riskDistribution;
    private List<CustomerAtRisk> customersAtRisk;
    private List<ChurnIndicator> churnIndicators;
    private PredictionAccuracy predictionAccuracy;
    private List<TrendData> trendData;
    private LocalDateTime lastUpdated;
    private int totalCustomersAnalyzed;

    /**
     * Overall metrics summary
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class OverallMetrics {
        private BigDecimal averageChurnRiskScore;
        private BigDecimal predictedChurnRate;
        private BigDecimal totalRevenueAtRisk;
        private int customersAtHighRisk;
    }

    /**
     * Risk distribution across levels
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RiskDistribution {
        private int lowRiskCount;
        private int mediumRiskCount;
        private int highRiskCount;
        private int criticalRiskCount;
        private BigDecimal lowRiskPercentage;
        private BigDecimal mediumRiskPercentage;
        private BigDecimal highRiskPercentage;
        private BigDecimal criticalRiskPercentage;
    }

    /**
     * Individual customer at risk
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CustomerAtRisk {
        private String customerEmail;
        private String customerId;
        private BigDecimal riskScore;
        private String riskLevel;
        private String primaryRiskFactor;
        private BigDecimal monthlyRevenue;
        private Integer daysUntilRenewal;
        private List<String> recommendations;
    }

    /**
     * Churn indicator
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ChurnIndicator {
        private String name;
        private BigDecimal value;
        private String trend;
        private String impactLevel;
        private String description;
        private int affectedCustomers;
        private List<IndicatorCustomer> customers;
    }

    /**
     * Customer details associated with a churn indicator
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class IndicatorCustomer {
        private String customerEmail;
        private String customerId;
        private String subscriptionId;
        private BigDecimal riskScore;
        private String riskLevel;
        private String primaryRiskFactor;
        private BigDecimal monthlyRevenue;
        private Integer daysUntilRenewal;
        private List<String> recommendations;
    }

    /**
     * Prediction accuracy metrics
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PredictionAccuracy {
        private BigDecimal overallAccuracy;
        private BigDecimal truePositiveRate;
        private BigDecimal falsePositiveRate;
        private BigDecimal precision;
        private BigDecimal recall;
        private BigDecimal f1Score;
        private LocalDateTime lastValidated;
        // Count fields for display
        private int totalPredictions;
        private int correctPredictions;
        private int falsePositives;
        private int falseNegatives;
    }

    /**
     * Trend data point
     */
    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TrendData {
        private LocalDate date;
        private BigDecimal averageRiskScore;
        private int highRiskCount;
        private int newChurnPredictions;
    }
}
