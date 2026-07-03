package com.lenz.kloud.dto.maxio.subscription;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioSubscription {
    private Long id;
    private String state;
    
    @JsonProperty("balance_in_cents")
    private Long balanceInCents;
    
    @JsonProperty("total_revenue_in_cents")
    private Long totalRevenueInCents;
    
    @JsonProperty("product_price_in_cents")
    private Long productPriceInCents;
    
    @JsonProperty("product_version_number")
    private Integer productVersionNumber;
    
    @JsonProperty("current_period_ends_at")
    private String currentPeriodEndsAt;
    
    @JsonProperty("next_assessment_at")
    private String nextAssessmentAt;
    
    @JsonProperty("trial_started_at")
    private String trialStartedAt;
    
    @JsonProperty("trial_ended_at")
    private String trialEndedAt;
    
    @JsonProperty("activated_at")
    private String activatedAt;
    
    @JsonProperty("expires_at")
    private String expiresAt;
    
    @JsonProperty("created_at")
    private String createdAt;
    
    @JsonProperty("updated_at")
    private String updatedAt;
    
    @JsonProperty("cancellation_message")
    private String cancellationMessage;
    
    @JsonProperty("cancellation_method")
    private String cancellationMethod;
    
    @JsonProperty("canceled_at")
    private String canceledAt;
    
    @JsonProperty("current_period_started_at")
    private String currentPeriodStartedAt;
    
    @JsonProperty("previous_state")
    private String previousState;
    
    @JsonProperty("signup_payment_id")
    private Long signupPaymentId;
    
    @JsonProperty("signup_revenue")
    private String signupRevenue;
    
    @JsonProperty("delayed_cancel_at")
    private String delayedCancelAt;
    
    @JsonProperty("coupon_code")
    private String couponCode;
    
    @JsonProperty("product_price_point_id")
    private Long productPricePointId;
    
    @JsonProperty("product_price_point_type")
    private String productPricePointType;
    
    @JsonProperty("next_product_id")
    private Long nextProductId;
    
    @JsonProperty("next_product_handle")
    private String nextProductHandle;
    
    @JsonProperty("payment_collection_method")
    private String paymentCollectionMethod;
    
    @JsonProperty("snap_day")
    private String snapDay;
    
    @JsonProperty("cancel_at_end_of_period")
    private Boolean cancelAtEndOfPeriod;
    
    @JsonProperty("customer")
    private MaxioSubscriptionCustomer customer;
    
    @JsonProperty("product")
    private MaxioSubscriptionProduct product;
}
