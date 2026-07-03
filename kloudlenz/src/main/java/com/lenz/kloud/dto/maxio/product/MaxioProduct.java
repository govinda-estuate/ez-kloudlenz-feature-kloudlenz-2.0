package com.lenz.kloud.dto.maxio.product;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioProduct {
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
    
    @JsonProperty("public_signup_pages")
    private Object publicSignupPages;
    
    @JsonProperty("product_price_point_name")
    private String productPricePointName;
    
    @JsonProperty("request_billing_address")
    private Boolean requestBillingAddress;
    
    @JsonProperty("require_billing_address")
    private Boolean requireBillingAddress;
    
    @JsonProperty("require_shipping_address")
    private Boolean requireShippingAddress;
    
    @JsonProperty("tax_code")
    private String taxCode;
    
    @JsonProperty("default_product_price_point_id")
    private Long defaultProductPricePointId;
    
    @JsonProperty("use_site_exchange_rate")
    private Boolean useSiteExchangeRate;
    
    @JsonProperty("item_category")
    private String itemCategory;
    
    @JsonProperty("product_price_point_id")
    private Long productPricePointId;
    
    @JsonProperty("product_price_point_handle")
    private String productPricePointHandle;

    @JsonProperty("isSubscribed")
    private Boolean isSubscribed;

    @JsonProperty("subscribedCount")
    private Integer subscribedCount;
}
