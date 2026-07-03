package com.lenz.kloud.service.churn;

import com.lenz.kloud.dto.churn.ChurnRiskAnalysisDTO;
import com.lenz.kloud.dto.churn.CustomerChurnMetricsDTO;
import com.lenz.kloud.entity.CustomerChurnMetric;
import com.lenz.kloud.repository.CustomerChurnMetricRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

/**
 * Service for calculating churn risk scores and predictions.
 * Uses a weighted scoring model based on multiple risk factors.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ChurnPredictionService {

    private final CustomerChurnMetricRepository churnMetricRepository;

    // Weight configuration for risk factors
    private static final BigDecimal PAYMENT_WEIGHT = new BigDecimal("0.30");     // 30%
    private static final BigDecimal USAGE_WEIGHT = new BigDecimal("0.25");       // 25%
    private static final BigDecimal ENGAGEMENT_WEIGHT = new BigDecimal("0.20");  // 20%
    private static final BigDecimal SUBSCRIPTION_WEIGHT = new BigDecimal("0.15"); // 15%
    private static final BigDecimal SUPPORT_WEIGHT = new BigDecimal("0.10");     // 10%

    /**
     * Analyze churn risk for a customer
     */
    @Transactional
    public ChurnRiskAnalysisDTO analyzeChurnRisk(CustomerChurnMetricsDTO metrics) {
        log.info("Analyzing churn risk for customer: {}", metrics.getCustomerEmail());

        // Calculate individual risk scores
        BigDecimal paymentRisk = calculatePaymentRisk(metrics);
        BigDecimal usageRisk = calculateUsageRisk(metrics);
        BigDecimal engagementRisk = calculateEngagementRisk(metrics);
        BigDecimal subscriptionRisk = calculateSubscriptionRisk(metrics);
        BigDecimal supportRisk = calculateSupportRisk(metrics);

        // Calculate weighted overall score
        BigDecimal overallScore = paymentRisk.multiply(PAYMENT_WEIGHT)
                .add(usageRisk.multiply(USAGE_WEIGHT))
                .add(engagementRisk.multiply(ENGAGEMENT_WEIGHT))
                .add(subscriptionRisk.multiply(SUBSCRIPTION_WEIGHT))
                .add(supportRisk.multiply(SUPPORT_WEIGHT))
                .setScale(2, RoundingMode.HALF_UP);

        // Determine risk level
        ChurnRiskAnalysisDTO.RiskLevel riskLevel = determineRiskLevel(overallScore);

        // Calculate churn probability
        BigDecimal churnProbability = calculateChurnProbability(overallScore);

        // Build risk factors
        ChurnRiskAnalysisDTO.RiskFactors riskFactors = ChurnRiskAnalysisDTO.RiskFactors.builder()
                .paymentRisk(paymentRisk)
                .usageRisk(usageRisk)
                .engagementRisk(engagementRisk)
                .subscriptionRisk(subscriptionRisk)
                .supportRisk(supportRisk)
                .paymentRiskReason(getPaymentRiskReason(metrics))
                .usageRiskReason(getUsageRiskReason(metrics))
                .engagementRiskReason(getEngagementRiskReason(metrics))
                .subscriptionRiskReason(getSubscriptionRiskReason(metrics))
                .supportRiskReason(getSupportRiskReason(metrics))
                .build();

        // Generate recommendations
        List<String> recommendations = generateRecommendations(metrics, riskLevel);
        List<String> actionItems = generateActionItems(metrics, riskLevel);

        // Save/update metric in database
        saveChurnMetric(metrics, overallScore, riskLevel, churnProbability, riskFactors);

        return ChurnRiskAnalysisDTO.builder()
                .customerEmail(metrics.getCustomerEmail())
                .customerId(metrics.getCustomerId())
                .subscriptionId(metrics.getSubscriptionId())
                .billingPlatform(metrics.getBillingPlatform())
                .overallRiskScore(overallScore)
                .riskLevel(riskLevel)
                .churnProbability(churnProbability)
                .riskFactors(riskFactors)
                .recommendations(recommendations)
                .actionItems(actionItems)
                .analyzedAt(LocalDateTime.now())
                .modelVersion("1.0.0")
                .build();
    }

    /**
     * Get existing churn risk for a customer
     */
    public Optional<ChurnRiskAnalysisDTO> getCustomerChurnRisk(String email) {
        return churnMetricRepository.findByCustomerEmail(email)
                .map(this::convertToDTO);
    }

    /**
     * Calculate payment risk score (0-100)
     */
    private BigDecimal calculatePaymentRisk(CustomerChurnMetricsDTO metrics) {
        BigDecimal score = BigDecimal.ZERO;

        // Consecutive payment failures (up to 50 points)
        int failures = metrics.getConsecutivePaymentFailures() != null ? metrics.getConsecutivePaymentFailures() : 0;
        BigDecimal failurePoints = BigDecimal.valueOf(Math.min(failures * 15, 50));
        score = score.add(failurePoints);
        log.debug("Payment risk - failures: {}, failurePoints: {}", failures, failurePoints);

        // Days since last payment (up to 30 points)
        int daysSincePayment = metrics.getDaysSinceLastPayment() != null ? metrics.getDaysSinceLastPayment() : 0;
        BigDecimal daysPoints = BigDecimal.ZERO;
        if (daysSincePayment > 60) {
            daysPoints = new BigDecimal("30");
        } else if (daysSincePayment > 30) {
            daysPoints = new BigDecimal("20");
        } else if (daysSincePayment > 14) {
            daysPoints = new BigDecimal("10");
        }
        score = score.add(daysPoints);
        log.debug("Payment risk - daysSincePayment: {}, daysPoints: {}", daysSincePayment, daysPoints);

        // No payment method on file (20 points)
        if (metrics.getHasPaymentMethodOnFile() != null && !metrics.getHasPaymentMethodOnFile()) {
            score = score.add(new BigDecimal("20"));
            log.debug("Payment risk - no payment method on file, adding 20 points");
        }

        log.info("Payment risk calculated for {}: score={} (failures={}, daysSince={})", 
                metrics.getCustomerEmail(), score, failures, daysSincePayment);
        return score.min(new BigDecimal("100"));
    }

    /**
     * Calculate usage risk score (0-100)
     */
    private BigDecimal calculateUsageRisk(CustomerChurnMetricsDTO metrics) {
        BigDecimal score = BigDecimal.ZERO;

        // Usage decline percentage (up to 60 points)
        BigDecimal decline = metrics.getUsageDeclinePercentage() != null ? 
                metrics.getUsageDeclinePercentage() : BigDecimal.ZERO;
        if (decline.compareTo(new BigDecimal("50")) > 0) {
            score = score.add(new BigDecimal("60"));
        } else if (decline.compareTo(new BigDecimal("30")) > 0) {
            score = score.add(new BigDecimal("40"));
        } else if (decline.compareTo(new BigDecimal("15")) > 0) {
            score = score.add(new BigDecimal("20"));
        }

        // Low current usage level (up to 40 points)
        BigDecimal currentUsage = metrics.getCurrentUsageLevel() != null ?
                metrics.getCurrentUsageLevel() : BigDecimal.ZERO;
        if (currentUsage.compareTo(new BigDecimal("20")) < 0) {
            score = score.add(new BigDecimal("40"));
        } else if (currentUsage.compareTo(new BigDecimal("40")) < 0) {
            score = score.add(new BigDecimal("25"));
        } else if (currentUsage.compareTo(new BigDecimal("60")) < 0) {
            score = score.add(new BigDecimal("10"));
        }

        return score.min(new BigDecimal("100"));
    }

    /**
     * Calculate engagement risk score (0-100)
     */
    private BigDecimal calculateEngagementRisk(CustomerChurnMetricsDTO metrics) {
        BigDecimal score = BigDecimal.ZERO;

        // Days since last login (up to 50 points)
        int daysSinceLogin = metrics.getDaysSinceLastLogin() != null ? metrics.getDaysSinceLastLogin() : 0;
        if (daysSinceLogin > 30) {
            score = score.add(new BigDecimal("50"));
        } else if (daysSinceLogin > 14) {
            score = score.add(new BigDecimal("30"));
        } else if (daysSinceLogin > 7) {
            score = score.add(new BigDecimal("15"));
        }

        // Low login frequency (up to 30 points)
        int loginFreq = metrics.getLoginFrequencyLast30Days() != null ? metrics.getLoginFrequencyLast30Days() : 0;
        if (loginFreq < 2) {
            score = score.add(new BigDecimal("30"));
        } else if (loginFreq < 5) {
            score = score.add(new BigDecimal("20"));
        } else if (loginFreq < 10) {
            score = score.add(new BigDecimal("10"));
        }

        // Low feature adoption (up to 20 points)
        BigDecimal adoption = metrics.getFeatureAdoptionRate() != null ?
                metrics.getFeatureAdoptionRate() : BigDecimal.ZERO;
        if (adoption.compareTo(new BigDecimal("25")) < 0) {
            score = score.add(new BigDecimal("20"));
        } else if (adoption.compareTo(new BigDecimal("50")) < 0) {
            score = score.add(new BigDecimal("10"));
        }

        return score.min(new BigDecimal("100"));
    }

    /**
     * Calculate subscription risk score (0-100)
     */
    private BigDecimal calculateSubscriptionRisk(CustomerChurnMetricsDTO metrics) {
        BigDecimal score = BigDecimal.ZERO;

        // Days until renewal (closer = higher risk if other factors are bad)
        int daysUntilRenewal = metrics.getDaysUntilRenewal() != null ? metrics.getDaysUntilRenewal() : 365;
        if (daysUntilRenewal < 7) {
            score = score.add(new BigDecimal("30"));
        } else if (daysUntilRenewal < 14) {
            score = score.add(new BigDecimal("20"));
        } else if (daysUntilRenewal < 30) {
            score = score.add(new BigDecimal("10"));
        }

        // Recent downgrade (35 points)
        if (metrics.getHasRecentDowngrade() != null && metrics.getHasRecentDowngrade()) {
            score = score.add(new BigDecimal("35"));
        }

        // Cancelled features (up to 35 points)
        int cancelledFeatures = metrics.getCancelledFeaturesCount() != null ? metrics.getCancelledFeaturesCount() : 0;
        score = score.add(BigDecimal.valueOf(Math.min(cancelledFeatures * 10, 35)));

        return score.min(new BigDecimal("100"));
    }

    /**
     * Calculate support risk score (0-100)
     */
    private BigDecimal calculateSupportRisk(CustomerChurnMetricsDTO metrics) {
        BigDecimal score = BigDecimal.ZERO;

        // Open support tickets (up to 50 points)
        int openTickets = metrics.getOpenSupportTicketCount() != null ? metrics.getOpenSupportTicketCount() : 0;
        score = score.add(BigDecimal.valueOf(Math.min(openTickets * 15, 50)));

        // Long resolution time (up to 50 points)
        int avgResolution = metrics.getAverageResolutionTime() != null ? metrics.getAverageResolutionTime() : 0;
        if (avgResolution > 72) {
            score = score.add(new BigDecimal("50"));
        } else if (avgResolution > 48) {
            score = score.add(new BigDecimal("30"));
        } else if (avgResolution > 24) {
            score = score.add(new BigDecimal("15"));
        }

        return score.min(new BigDecimal("100"));
    }

    /**
     * Determine risk level based on overall score
     */
    private ChurnRiskAnalysisDTO.RiskLevel determineRiskLevel(BigDecimal score) {
        if (score.compareTo(new BigDecimal("80")) >= 0) {
            return ChurnRiskAnalysisDTO.RiskLevel.CRITICAL;
        } else if (score.compareTo(new BigDecimal("60")) >= 0) {
            return ChurnRiskAnalysisDTO.RiskLevel.HIGH;
        } else if (score.compareTo(new BigDecimal("30")) >= 0) {
            return ChurnRiskAnalysisDTO.RiskLevel.MEDIUM;
        }
        return ChurnRiskAnalysisDTO.RiskLevel.LOW;
    }

    /**
     * Calculate churn probability (0-100%)
     */
    private BigDecimal calculateChurnProbability(BigDecimal riskScore) {
        // Simple sigmoid-like transformation
        return riskScore.multiply(new BigDecimal("0.95"))
                .setScale(2, RoundingMode.HALF_UP);
    }

    // Risk reason methods
    private String getPaymentRiskReason(CustomerChurnMetricsDTO m) {
        if (m.getConsecutivePaymentFailures() != null && m.getConsecutivePaymentFailures() > 0) {
            return m.getConsecutivePaymentFailures() + " consecutive payment failures";
        }
        if (m.getHasPaymentMethodOnFile() != null && !m.getHasPaymentMethodOnFile()) {
            return "No payment method on file";
        }
        return "Payment status healthy";
    }

    private String getUsageRiskReason(CustomerChurnMetricsDTO m) {
        BigDecimal decline = m.getUsageDeclinePercentage() != null ? m.getUsageDeclinePercentage() : BigDecimal.ZERO;
        if (decline.compareTo(new BigDecimal("30")) > 0) {
            return "Usage declined by " + decline + "%";
        }
        return "Usage within normal range";
    }

    private String getEngagementRiskReason(CustomerChurnMetricsDTO m) {
        int daysSinceLogin = m.getDaysSinceLastLogin() != null ? m.getDaysSinceLastLogin() : 0;
        if (daysSinceLogin > 14) {
            return "No login for " + daysSinceLogin + " days";
        }
        return "Engagement healthy";
    }

    private String getSubscriptionRiskReason(CustomerChurnMetricsDTO m) {
        if (m.getHasRecentDowngrade() != null && m.getHasRecentDowngrade()) {
            return "Recent subscription downgrade";
        }
        int daysUntilRenewal = m.getDaysUntilRenewal() != null ? m.getDaysUntilRenewal() : 365;
        if (daysUntilRenewal < 14) {
            return "Renewal due in " + daysUntilRenewal + " days";
        }
        return "Subscription stable";
    }

    private String getSupportRiskReason(CustomerChurnMetricsDTO m) {
        int openTickets = m.getOpenSupportTicketCount() != null ? m.getOpenSupportTicketCount() : 0;
        if (openTickets > 0) {
            return openTickets + " unresolved support ticket(s)";
        }
        return "No open support issues";
    }

    /**
     * Generate recommendations based on risk
     */
    private List<String> generateRecommendations(CustomerChurnMetricsDTO m, ChurnRiskAnalysisDTO.RiskLevel level) {
        List<String> recommendations = new ArrayList<>();

        if (m.getConsecutivePaymentFailures() != null && m.getConsecutivePaymentFailures() > 0) {
            recommendations.add("Contact customer to update payment method");
        }
        if (m.getDaysSinceLastLogin() != null && m.getDaysSinceLastLogin() > 14) {
            recommendations.add("Send re-engagement email campaign");
        }
        if (m.getHasRecentDowngrade() != null && m.getHasRecentDowngrade()) {
            recommendations.add("Offer personalized upgrade incentive");
        }
        if (m.getOpenSupportTicketCount() != null && m.getOpenSupportTicketCount() > 0) {
            recommendations.add("Prioritize support ticket resolution");
        }

        if (level == ChurnRiskAnalysisDTO.RiskLevel.CRITICAL) {
            recommendations.add("Schedule urgent customer success call");
            recommendations.add("Consider retention offer");
        }

        return recommendations;
    }

    /**
     * Generate action items
     */
    private List<String> generateActionItems(CustomerChurnMetricsDTO m, ChurnRiskAnalysisDTO.RiskLevel level) {
        List<String> actions = new ArrayList<>();

        if (level == ChurnRiskAnalysisDTO.RiskLevel.CRITICAL || level == ChurnRiskAnalysisDTO.RiskLevel.HIGH) {
            actions.add("Review account within 24 hours");
            actions.add("Prepare retention strategy");
        }

        return actions;
    }

    /**
     * Save churn metric to database with upsert logic to prevent duplicate key violations
     */
    private synchronized void saveChurnMetric(CustomerChurnMetricsDTO metrics, BigDecimal score,
                                 ChurnRiskAnalysisDTO.RiskLevel level, BigDecimal probability,
                                 ChurnRiskAnalysisDTO.RiskFactors factors) {
        try {
            CustomerChurnMetric entity = churnMetricRepository.findByCustomerEmail(metrics.getCustomerEmail())
                    .orElseGet(() -> {
                        CustomerChurnMetric newEntity = new CustomerChurnMetric();
                        newEntity.setCustomerEmail(metrics.getCustomerEmail());
                        newEntity.setCreatedAt(LocalDateTime.now());
                        return newEntity;
                    });

            entity.setCustomerId(metrics.getCustomerId());
            entity.setSubscriptionId(metrics.getSubscriptionId());
            entity.setBillingPlatform(metrics.getBillingPlatform());
            entity.setChurnRiskScore(score);
            entity.setRiskLevel(CustomerChurnMetric.RiskLevel.valueOf(level.name()));
            entity.setChurnProbability(probability);
            entity.setPaymentRiskScore(factors.getPaymentRisk());
            entity.setUsageRiskScore(factors.getUsageRisk());
            entity.setEngagementRiskScore(factors.getEngagementRisk());
            entity.setSubscriptionRiskScore(factors.getSubscriptionRisk());
            entity.setSupportRiskScore(factors.getSupportRisk());
            entity.setConsecutivePaymentFailures(metrics.getConsecutivePaymentFailures());
            entity.setDaysSinceLastPayment(metrics.getDaysSinceLastPayment());
            entity.setUsageDeclinePercentage(metrics.getUsageDeclinePercentage());
            entity.setDaysSinceLastLogin(metrics.getDaysSinceLastLogin());
            entity.setDaysUntilRenewal(metrics.getDaysUntilRenewal());
            entity.setHasRecentDowngrade(metrics.getHasRecentDowngrade());
            entity.setOpenSupportTicketCount(metrics.getOpenSupportTicketCount());
            entity.setMonthlySpend(metrics.getMonthlySpend());
            entity.setIsActive(true);
            entity.setLastAnalyzedAt(LocalDateTime.now());
            entity.setUpdatedAt(LocalDateTime.now());

            churnMetricRepository.save(entity);
            log.debug("Saved churn metric for customer: {}", metrics.getCustomerEmail());
        } catch (Exception e) {
            log.warn("Failed to save churn metric for {}: {}. Will retry on next analysis.", 
                    metrics.getCustomerEmail(), e.getMessage());
        }
    }

    /**
     * Convert entity to DTO
     */
    private ChurnRiskAnalysisDTO convertToDTO(CustomerChurnMetric entity) {
        return ChurnRiskAnalysisDTO.builder()
                .customerEmail(entity.getCustomerEmail())
                .customerId(entity.getCustomerId())
                .subscriptionId(entity.getSubscriptionId())
                .billingPlatform(entity.getBillingPlatform())
                .overallRiskScore(entity.getChurnRiskScore())
                .riskLevel(ChurnRiskAnalysisDTO.RiskLevel.valueOf(entity.getRiskLevel().name()))
                .churnProbability(entity.getChurnProbability())
                .riskFactors(ChurnRiskAnalysisDTO.RiskFactors.builder()
                        .paymentRisk(entity.getPaymentRiskScore())
                        .usageRisk(entity.getUsageRiskScore())
                        .engagementRisk(entity.getEngagementRiskScore())
                        .subscriptionRisk(entity.getSubscriptionRiskScore())
                        .supportRisk(entity.getSupportRiskScore())
                        .build())
                .analyzedAt(entity.getLastAnalyzedAt())
                .modelVersion("1.0.0")
                .build();
    }
}
