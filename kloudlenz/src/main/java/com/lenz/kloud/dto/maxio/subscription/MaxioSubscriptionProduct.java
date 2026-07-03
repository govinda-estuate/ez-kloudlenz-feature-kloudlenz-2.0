package com.lenz.kloud.dto.maxio.subscription;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioSubscriptionProduct {
    private Long id;
    private String name;
    private String handle;
    private String description;
    
    @JsonProperty("accounting_code")
    private String accountingCode;
    
    @JsonProperty("request_credit_card")
    private Boolean requestCreditCard;
    
    @JsonProperty("expiration_interval")
    private Integer expirationInterval;
    
    @JsonProperty("expiration_interval_unit")
    private String expirationIntervalUnit;
    
    @JsonProperty("created_at")
    private String createdAt;
    
    @JsonProperty("updated_at")
    private String updatedAt;
    
    @JsonProperty("price_in_cents")
    private Long priceInCents;
    
    private String interval;
    
    @JsonProperty("interval_unit")
    private String intervalUnit;
    
    @JsonProperty("initial_charge_in_cents")
    private Long initialChargeInCents;
    
    @JsonProperty("trial_price_in_cents")
    private Long trialPriceInCents;
    
    @JsonProperty("trial_interval")
    private Integer trialInterval;
    
    @JsonProperty("trial_interval_unit")
    private String trialIntervalUnit;
    
    @JsonProperty("archived_at")
    private String archivedAt;
    
    @JsonProperty("require_credit_card")
    private Boolean requireCreditCard;
    
    @JsonProperty("return_params")
    private String returnParams;
    
    @JsonProperty("taxable")
    private Boolean taxable;
    
    @JsonProperty("update_return_url")
    private String updateReturnUrl;
    
    @JsonProperty("initial_charge_after_trial")
    private Boolean initialChargeAfterTrial;
    
    @JsonProperty("version_number")
    private Integer versionNumber;
    
    @JsonProperty("update_return_params")
    private String updateReturnParams;
    
    @JsonProperty("product_family")
    private MaxioProductFamily productFamily;
}
