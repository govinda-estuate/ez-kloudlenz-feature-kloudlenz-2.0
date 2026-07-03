package com.lenz.kloud.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Entity to store customer churn metrics and analysis results.
 */
@Entity
@Table(name = "customer_churn_metric", indexes = {
    @Index(name = "idx_customer_email", columnList = "customerEmail"),
    @Index(name = "idx_risk_level", columnList = "riskLevel"),
    @Index(name = "idx_analyzed_at", columnList = "lastAnalyzedAt")
})
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerChurnMetric {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String customerEmail;

    private String customerId;
    private String subscriptionId;
    private String billingPlatform;

    // Risk scores
    @Column(precision = 5, scale = 2)
    private BigDecimal churnRiskScore;

    @Enumerated(EnumType.STRING)
    private RiskLevel riskLevel;

    @Column(precision = 5, scale = 2)
    private BigDecimal churnProbability;

    // Risk breakdown
    @Column(precision = 5, scale = 2)
    private BigDecimal paymentRiskScore;
    @Column(precision = 5, scale = 2)
    private BigDecimal usageRiskScore;
    @Column(precision = 5, scale = 2)
    private BigDecimal engagementRiskScore;
    @Column(precision = 5, scale = 2)
    private BigDecimal subscriptionRiskScore;
    @Column(precision = 5, scale = 2)
    private BigDecimal supportRiskScore;

    // Metric inputs
    private Integer consecutivePaymentFailures;
    private Integer daysSinceLastPayment;
    @Column(precision = 10, scale = 2)
    private BigDecimal usageDeclinePercentage;
    private Integer daysSinceLastLogin;
    private Integer daysUntilRenewal;
    private Boolean hasRecentDowngrade;
    private Integer openSupportTicketCount;

    @Column(precision = 12, scale = 2)
    private BigDecimal monthlySpend;

    // Status
    @Builder.Default
    private Boolean isActive = true;

    // Timestamps
    private LocalDateTime lastAnalyzedAt;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
        lastAnalyzedAt = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
        lastAnalyzedAt = LocalDateTime.now();
    }

    /**
     * Risk level enumeration
     */
    public enum RiskLevel {
        LOW,      // 0-30
        MEDIUM,   // 31-60
        HIGH,     // 61-80
        CRITICAL  // 81-100
    }
}
