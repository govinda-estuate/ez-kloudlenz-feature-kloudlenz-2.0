package com.lenz.kloud.dto.maxio.payment;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;

/**
 * DTO representing a Maxio refund transaction.
 * This is derived from MaxioTransaction but contains only refund-relevant fields.
 */
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioRefund {
    
    private Long id;
    
    @JsonProperty("transaction_type")
    private String transactionType;
    
    @JsonProperty("success")
    private Boolean success;
    
    @JsonProperty("amount_in_cents")
    private Long amountInCents;
    
    /**
     * Amount in dollars (derived from amountInCents)
     */
    private BigDecimal amount;
    
    private String memo;
    
    @JsonProperty("created_at")
    private String createdAt;
    
    @JsonProperty("customer_id")
    private Long customerId;
    
    @JsonProperty("subscription_id")
    private Long subscriptionId;
    
    @JsonProperty("payment_id")
    private Long paymentId;
    
    @JsonProperty("gateway_transaction_id")
    private String gatewayTransactionId;
    
    @JsonProperty("gateway_used")
    private String gatewayUsed;
    
    @JsonProperty("invoice_id")
    private Long invoiceId;
    
    @JsonProperty("original_amount_in_cents")
    private Long originalAmountInCents;
    
    @JsonProperty("refunded_amount_in_cents")
    private Long refundedAmountInCents;
    
    @JsonProperty("card_number")
    private String cardNumber;
    
    @JsonProperty("card_type")
    private String cardType;
    
    /**
     * Creates a MaxioRefund from a MaxioTransaction.
     * 
     * @param transaction The source transaction
     * @return MaxioRefund with refund-relevant fields populated
     */
    public static MaxioRefund fromTransaction(MaxioTransaction transaction) {
        MaxioRefund refund = new MaxioRefund();
        refund.setId(transaction.getId());
        refund.setTransactionType(transaction.getTransactionType());
        refund.setSuccess(transaction.getSuccess());
        refund.setAmountInCents(transaction.getAmountInCents());
        refund.setMemo(transaction.getMemo());
        refund.setCreatedAt(transaction.getCreatedAt());
        refund.setCustomerId(transaction.getCustomerId());
        refund.setSubscriptionId(transaction.getSubscriptionId());
        refund.setPaymentId(transaction.getPaymentId());
        refund.setGatewayTransactionId(transaction.getGatewayTransactionId());
        refund.setGatewayUsed(transaction.getGatewayUsed());
        refund.setInvoiceId(transaction.getInvoiceId());
        refund.setOriginalAmountInCents(transaction.getOriginalAmountInCents());
        refund.setRefundedAmountInCents(transaction.getRefundedAmountInCents());
        refund.setCardNumber(transaction.getCardNumber());
        refund.setCardType(transaction.getCardType());
        
        // Convert cents to dollars
        if (transaction.getAmountInCents() != null) {
            refund.setAmount(BigDecimal.valueOf(transaction.getAmountInCents())
                    .divide(BigDecimal.valueOf(100)));
        }
        
        return refund;
    }
}
