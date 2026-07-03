package com.lenz.kloud.repository;

import com.lenz.kloud.entity.CustomerChurnMetric;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

/**
 * Repository for customer churn metrics.
 */
@Repository
public interface CustomerChurnMetricRepository extends JpaRepository<CustomerChurnMetric, Long> {

    Optional<CustomerChurnMetric> findByCustomerEmail(String customerEmail);

    List<CustomerChurnMetric> findByIsActiveTrue();

    List<CustomerChurnMetric> findByRiskLevelAndIsActiveTrueOrderByChurnRiskScoreDesc(
            CustomerChurnMetric.RiskLevel riskLevel);

    List<CustomerChurnMetric> findByChurnRiskScoreGreaterThanAndIsActiveTrueOrderByChurnRiskScoreDesc(
            BigDecimal threshold);

    long countByIsActiveTrue();

    long countByRiskLevelAndIsActiveTrue(CustomerChurnMetric.RiskLevel riskLevel);

    @Query("SELECT AVG(c.churnRiskScore) FROM CustomerChurnMetric c WHERE c.isActive = true")
    BigDecimal calculateAverageRiskScore();

    @Query("SELECT SUM(c.monthlySpend) FROM CustomerChurnMetric c WHERE c.isActive = true AND c.riskLevel IN ('HIGH', 'CRITICAL')")
    BigDecimal calculateTotalRevenueAtRisk();

    @Query("SELECT c.riskLevel, COUNT(c) FROM CustomerChurnMetric c WHERE c.isActive = true GROUP BY c.riskLevel")
    List<Object[]> countByRiskLevel();

    List<CustomerChurnMetric> findByConsecutivePaymentFailuresGreaterThanAndIsActiveTrue(int failures);

    List<CustomerChurnMetric> findByDaysSinceLastLoginGreaterThanAndIsActiveTrue(int days);

    List<CustomerChurnMetric> findByHasRecentDowngradeTrueAndIsActiveTrue();

    int deleteByCustomerEmail(String customerEmail);
}
