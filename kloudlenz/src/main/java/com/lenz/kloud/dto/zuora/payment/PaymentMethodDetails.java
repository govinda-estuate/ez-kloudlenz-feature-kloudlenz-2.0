package com.lenz.kloud.dto.zuora.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class PaymentMethodDetails {
    @JsonProperty("id")
    private String id;

    // Credit Card specific fields
    @JsonProperty("cardNumber")
    private String cardNumber;

    @JsonProperty("expirationMonth")
    private Integer expirationMonth;

    @JsonProperty("expirationYear")
    private Integer expirationYear;

    @JsonProperty("creditCardType")
    private String creditCardType;

    // ACH specific fields
    @JsonProperty("bankABACode")
    private String bankABACode;

    @JsonProperty("bankAccountNumber")
    private String bankAccountNumber;

    @JsonProperty("bankAccountType")
    private String bankAccountType;

    @JsonProperty("bankName")
    private String bankName;

    @JsonProperty("bankAccountName")
    private String bankAccountName;

    // PayPal specific fields
    @JsonProperty("BAID")
    private String baid;

    @JsonProperty("email")
    private String paypalEmail;

    // Common fields
    @JsonProperty("accountHolderInfo")
    private AccountHolderInfo accountHolderInfo;

    @JsonProperty("mandateInfo")
    private MandateInfo mandateInfo;

    @JsonProperty("identityNumber")
    private String identityNumber;

    @JsonProperty("type")
    private String type;

    @JsonProperty("isDefault")
    private Boolean isDefault;

    @JsonProperty("accountKey")
    private String accountKey;

    @JsonProperty("paymentMethodNumber")
    private String paymentMethodNumber;

    @JsonProperty("status")
    private String status;

    @JsonProperty("lastTransaction")
    private String lastTransaction;

    @JsonProperty("useDefaultRetryRule")
    private Boolean useDefaultRetryRule;

    @JsonProperty("bankIdentificationNumber")
    private String bankIdentificationNumber;

    @JsonProperty("deviceSessionId")
    private String deviceSessionId;

    @JsonProperty("existingMandate")
    private String existingMandate;

    @JsonProperty("ipAddress")
    private String ipAddress;

    @JsonProperty("lastFailedSaleTransactionDate")
    private String lastFailedSaleTransactionDate;

    @JsonProperty("lastTransactionDateTime")
    private String lastTransactionDateTime;

    @JsonProperty("lastTransactionStatus")
    private String lastTransactionStatus;

    @JsonProperty("maxConsecutivePaymentFailures")
    private Integer maxConsecutivePaymentFailures;

    @JsonProperty("numConsecutiveFailures")
    private Integer numConsecutiveFailures;

    @JsonProperty("paymentRetryWindow")
    private Integer paymentRetryWindow;

    @JsonProperty("totalNumberOfProcessedPayments")
    private Integer totalNumberOfProcessedPayments;

    @JsonProperty("totalNumberOfErrorPayments")
    private Integer totalNumberOfErrorPayments;

    @JsonProperty("createdDate")
    private String createdDate;

    @JsonProperty("updatedDate")
    private String updatedDate;

    @JsonProperty("createdBy")
    private String createdBy;

    @JsonProperty("updatedBy")
    private String updatedBy;

    // Custom fields
    @JsonProperty("adyenapplepay_addtional__c")
    private String adyenapplepayAdditional;

    @JsonProperty("OtherCardBrand__c")
    private String otherCardBrand;

    @JsonProperty("PMTest__c")
    private String pmTest;

    @JsonProperty("MycustomerField1__c")
    private String mycustomerField1;
}
