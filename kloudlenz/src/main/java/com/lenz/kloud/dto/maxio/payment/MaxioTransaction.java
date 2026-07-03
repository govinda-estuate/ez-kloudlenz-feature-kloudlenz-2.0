package com.lenz.kloud.dto.maxio.payment;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioTransaction {
    private Long id;
    
    @JsonProperty("transaction_type")
    private String transactionType;
    
    @JsonProperty("success")
    private Boolean success;
    
    @JsonProperty("amount_in_cents")
    private Long amountInCents;
    
    private String memo;
    
    @JsonProperty("created_at")
    private String createdAt;
    
    @JsonProperty("starting_balance_in_cents")
    private Long startingBalanceInCents;
    
    @JsonProperty("ending_balance_in_cents")
    private Long endingBalanceInCents;
    
    @JsonProperty("customer_id")
    private Long customerId;
    
    @JsonProperty("subscription_id")
    private Long subscriptionId;
    
    @JsonProperty("payment_id")
    private Long paymentId;
    
    @JsonProperty("kind")
    private String kind;
    
    @JsonProperty("gateway_transaction_id")
    private String gatewayTransactionId;
    
    @JsonProperty("gateway_order_id")
    private String gatewayOrderId;
    
    @JsonProperty("gateway_used")
    private String gatewayUsed;
    
    @JsonProperty("statement_id")
    private Long statementId;
    
    @JsonProperty("card_number")
    private String cardNumber;
    
    @JsonProperty("card_type")
    private String cardType;
    
    @JsonProperty("card_expiration")
    private String cardExpiration;
    
    @JsonProperty("product_id")
    private Long productId;
    
    @JsonProperty("tax_id")
    private Long taxId;
    
    @JsonProperty("component_id")
    private Long componentId;
    
    @JsonProperty("invoice_id")
    private Long invoiceId;
    
    @JsonProperty("original_amount_in_cents")
    private Long originalAmountInCents;
    
    @JsonProperty("discount_amount_in_cents")
    private Long discountAmountInCents;
    
    @JsonProperty("taxable_amount_in_cents")
    private Long taxableAmountInCents;
    
    @JsonProperty("refunded_amount_in_cents")
    private Long refundedAmountInCents;
}
