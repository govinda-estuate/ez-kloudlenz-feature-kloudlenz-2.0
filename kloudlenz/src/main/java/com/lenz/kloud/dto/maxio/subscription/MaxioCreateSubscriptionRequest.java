package com.lenz.kloud.dto.maxio.subscription;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MaxioCreateSubscriptionRequest {
    @JsonProperty("product_handle")
    private String productHandle;
    
    @JsonProperty("customer_id")
    private String customerId;
    
    @JsonProperty("payment_collection_method")
    private String paymentCollectionMethod;
    
    @JsonProperty("credit_card_attributes")
    private MaxioCreditCardAttributes creditCardAttributes;
    
    @JsonProperty("components")
    private Object components;
    
    @JsonProperty("currency_prices")
    private Object currencyPrices;
    
    @JsonProperty("custom_price")
    private Object customPrice;
    
    @JsonProperty("coupon_code")
    private String couponCode;
    
    @JsonProperty("next_billing_at")
    private String nextBillingAt;
    
    @JsonProperty("initial_billing_at")
    private String initialBillingAt;
    
    @JsonProperty("stored_credential_transaction_id")
    private String storedCredentialTransactionId;
    
    @JsonProperty("sales_rep_id")
    private Long salesRepId;
    
    @JsonProperty("payment_profile_id")
    private Long paymentProfileId;
    
    private String reference;
    
    @JsonProperty("customer_attributes")
    private Object customerAttributes;
    
    @JsonProperty("agreement_terms")
    private String agreementTerms;
    
    @JsonProperty("authorizer_first_name")
    private String authorizerFirstName;
    
    @JsonProperty("authorizer_last_name")
    private String authorizerLastName;
    
    @JsonProperty("calendar_billing")
    private Object calendarBilling;
    
    @JsonProperty("metafields")
    private Object metafields;
}
