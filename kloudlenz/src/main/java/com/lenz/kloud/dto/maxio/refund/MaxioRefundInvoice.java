package com.lenz.kloud.dto.maxio.refund;

import lombok.Data;

import java.util.List;

@Data
public class MaxioRefundInvoice {

    private String uid;
    private Long siteId;
    private Long customerId;
    private Long subscriptionId;
    private String number;
    private Integer sequenceNumber;
    private String createdAt;
    private String updatedAt;
    private String issueDate;
    private String dueDate;
    private String paidDate;
    private String status;
    private String collectionMethod;
    private String paymentInstructions;
    private String currency;
    private String consolidationLevel;
    private String parentInvoiceUid;
    private String parentInvoiceNumber;
    private Long groupPrimarySubscriptionId;
    private String productName;
    private String productFamilyName;
    private String role;

    private Seller seller;
    private Customer customer;
    private Address billingAddress;
    private Address shippingAddress;

    private String memo;
    private String subtotalAmount;
    private String discountAmount;
    private String taxAmount;
    private String totalAmount;
    private String creditAmount;
    private String debitAmount;
    private String paidAmount;
    private String refundAmount;
    private String dueAmount;

    private List<LineItem> lineItems;
    private List<Payment> payments;
    private List<Refund> refunds;

    private List<Object> discounts;
    private List<Object> taxes;
    private List<Object> credits;
    private List<Object> debits;
    private List<Object> customFields;

    private PreviousBalance previousBalanceData;
    private Object avataxDetails;

    private String publicUrl;
    private String publicUrlExpiresOn;

}
