package com.lenz.kloud.controller;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.churn.ChurnDashboardDTO;
import com.lenz.kloud.dto.churn.ChurnRiskAnalysisDTO;
import com.lenz.kloud.dto.churn.CustomerChurnMetricsDTO;
import com.lenz.kloud.service.churn.ChurnDashboardService;
import com.lenz.kloud.service.churn.ChurnPredictionService;
import com.lenz.kloud.service.churn.ChurnUserAggregationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

/**
 * Controller for churn prediction endpoints.
 * Provides APIs for analyzing churn risk and retrieving dashboard data.
 */
@RestController
@RequestMapping("/api/churn")
@RequiredArgsConstructor
@Slf4j
@CrossOrigin(origins = "*")
public class ChurnPredictionController {

    private final ChurnDashboardService dashboardService;
    private final ChurnPredictionService predictionService;
    private final ChurnUserAggregationService aggregationService;

    /**
     * Get churn dashboard data for all users.
     * This is the main endpoint for the admin dashboard.
     * 
     * @param refresh If true, re-analyzes all users. If false, returns cached data.
     * @return Dashboard data with overall metrics, risk distribution, and at-risk customers
     */
    @GetMapping("/dashboard")
    public Mono<ResponseEntity<ApiResponseWrapper>> getDashboard(
            @RequestParam(defaultValue = "false") boolean refresh) {
        
        log.info("Dashboard request received, refresh={}", refresh);

        if (refresh) {
            // Re-analyze all users and return fresh data
            return dashboardService.analyzeAllUsersAndGetDashboard()
                    .map(dashboard -> ResponseEntity.ok(
                            new ApiResponseWrapper("Dashboard data retrieved with fresh analysis", 200, dashboard)))
                    .onErrorResume(e -> {
                        log.error("Error fetching dashboard with refresh: {}", e.getMessage());
                        return Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                .body(new ApiResponseWrapper("Failed to analyze users: " + e.getMessage(), 500, null)));
                    });
        } else {
            // Return cached/stored data (faster)
            ChurnDashboardDTO dashboard = dashboardService.getDashboardFromStoredMetrics();
            return Mono.just(ResponseEntity.ok(
                    new ApiResponseWrapper("Dashboard data retrieved from stored metrics", 200, dashboard)));
        }
    }

    /**
     * Analyze all users in the background and update stored metrics.
     * Returns immediately while analysis runs asynchronously.
     * 
     * @return Confirmation that analysis has started
     */
    @PostMapping("/analyze-all")
    public ResponseEntity<ApiResponseWrapper> triggerFullAnalysis() {
        log.info("Full analysis triggered");
        
        dashboardService.runBackgroundAnalysis();
        
        return ResponseEntity.accepted()
                .body(new ApiResponseWrapper("Analysis started in background", 202, 
                        "Analysis is running. Check dashboard in a few minutes."));
    }

    /**
     * Analyze churn risk for a specific customer by email.
     * 
     * @param email Customer email address
     * @return Detailed churn risk analysis
     */
    @GetMapping("/customer/{email}")
    public Mono<ResponseEntity<ApiResponseWrapper>> analyzeCustomer(
            @PathVariable String email) {
        
        log.info("Analyzing churn risk for customer: {}", email);

        return aggregationService.getMetricsForUser(email)
                .map(predictionService::analyzeChurnRisk)
                .map(analysis -> ResponseEntity.ok(
                        new ApiResponseWrapper("Churn analysis completed for " + email, 200, analysis)))
                .onErrorResume(e -> {
                    log.error("Error analyzing customer {}: {}", email, e.getMessage());
                    return Mono.just(ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body(new ApiResponseWrapper("Customer not found or analysis failed: " + e.getMessage(), 404, null)));
                });
    }

    /**
     * Get stored churn risk for a customer (if previously analyzed).
     * 
     * @param email Customer email address
     * @return Stored churn risk analysis or 404 if not found
     */
    @GetMapping("/customer/{email}/stored")
    public ResponseEntity<ApiResponseWrapper> getStoredCustomerRisk(
            @PathVariable String email) {
        
        log.info("Fetching stored churn risk for customer: {}", email);

        return predictionService.getCustomerChurnRisk(email)
                .map(analysis -> ResponseEntity.ok(
                        new ApiResponseWrapper("Stored churn analysis found for " + email, 200, analysis)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(new ApiResponseWrapper("No stored analysis found for " + email, 404, null)));
    }

    /**
     * Analyze churn risk with custom metrics (for testing or manual input).
     * 
     * @param metrics Customer churn metrics
     * @return Churn risk analysis based on provided metrics
     */
    @PostMapping("/analyze")
    public ResponseEntity<ApiResponseWrapper> analyzeWithCustomMetrics(
            @RequestBody CustomerChurnMetricsDTO metrics) {
        
        log.info("Analyzing churn with custom metrics for: {}", metrics.getCustomerEmail());

        try {
            ChurnRiskAnalysisDTO analysis = predictionService.analyzeChurnRisk(metrics);
            return ResponseEntity.ok(
                    new ApiResponseWrapper("Churn analysis completed", 200, analysis));
        } catch (Exception e) {
            log.error("Error analyzing with custom metrics: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(new ApiResponseWrapper("Analysis failed: " + e.getMessage(), 500, null));
        }
    }

    /**
     * Get customers at high/critical risk.
     * 
     * @param limit Maximum number of customers to return (default 20)
     * @return List of high-risk customers
     */
    @GetMapping("/high-risk")
    public ResponseEntity<ApiResponseWrapper> getHighRiskCustomers(
            @RequestParam(defaultValue = "20") int limit) {
        
        log.info("Fetching high risk customers, limit={}", limit);

        ChurnDashboardDTO dashboard = dashboardService.getDashboardFromStoredMetrics();
        var customersAtRisk = dashboard.getCustomersAtRisk();
        
        if (customersAtRisk != null && customersAtRisk.size() > limit) {
            customersAtRisk = customersAtRisk.subList(0, limit);
        }

        return ResponseEntity.ok(
                new ApiResponseWrapper("High risk customers retrieved", 200, customersAtRisk));
    }

    /**
     * Health check endpoint for the churn prediction service.
     */
    @GetMapping("/health")
    public ResponseEntity<ApiResponseWrapper> healthCheck() {
        return ResponseEntity.ok(
                new ApiResponseWrapper("Churn prediction service is healthy", 200, "OK"));
    }
}
