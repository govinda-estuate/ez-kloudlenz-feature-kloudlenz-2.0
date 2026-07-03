package com.lenz.kloud.dto.maxio.refund;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class EventData {
    // Common fields
    private String consolidationLevel;
    private String memo;
    private String transactionTime;
    @JsonProperty("transaction_id")
    private Long transactionId;

    // issue_invoice event fields
    private String fromStatus;
    private String toStatus;
    private String dueAmount;
    private String totalAmount;

    // apply_payment event fields
    private String appliedAmount;
    private String originalAmount;
    private String parentInvoiceNumber;
    private String receivedOn;
    private Boolean prepayment;
    private Boolean external;

    @JsonProperty("payment_method")
    private PaymentMethod paymentMethod;

    @JsonProperty("payment_applications")
    private List<PaymentApplication> paymentApplications;

    private String uid;

    // refund_invoice event fields
    private Boolean applyCreditNote;
    private Boolean applyDebitNote;

    @JsonProperty("credit_note_attributes")
    private Object creditNoteAttributes;

    @JsonProperty("debit_note_attributes")
    private Object debitNoteAttributes;

    private String refundAmount;
    private Long paymentId;
    private Long splitTransactionId;
    private Long refundId;

    @JsonProperty("payer")
    private Customer payer;
}
