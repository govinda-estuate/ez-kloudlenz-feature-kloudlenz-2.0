package com.lenz.kloud.dto.maxio.subscription;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MaxioUpdateSubscriptionRequest {
    @JsonProperty("next_billing_at")
    private String nextBillingAt;
    
    @JsonProperty("product_handle")
    private String productHandle;
    
    @JsonProperty("product_id")
    private Long productId;
    
    @JsonProperty("product_price_point_id")
    private Long productPricePointId;
    
    @JsonProperty("snap_day")
    private String snapDay;
    
    @JsonProperty("custom_price")
    private Object customPrice;
    
    @JsonProperty("components")
    private Object components;
    
    @JsonProperty("credit_card_attributes")
    private MaxioCreditCardAttributes creditCardAttributes;
    
    @JsonProperty("payment_collection_method")
    private String paymentCollectionMethod;
    
    @JsonProperty("receive_notifications")
    private Boolean receiveNotifications;
    
    @JsonProperty("net_terms")
    private Integer netTerms;
}
