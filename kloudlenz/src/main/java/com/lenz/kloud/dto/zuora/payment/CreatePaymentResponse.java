package com.lenz.kloud.dto.zuora.payment;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.math.BigDecimal;
import java.util.List;

@EqualsAndHashCode(callSuper = true)
@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CreatePaymentResponse extends ApiError {
    @JsonProperty("id")
    private String id;

    @JsonProperty("number")
    private String number;

    @JsonProperty("status")
    private String status;

    @JsonProperty("type")
    private String type;

    @JsonProperty("accountId")
    private String accountId;

    @JsonProperty("accountNumber")
    private String accountNumber;

    @JsonProperty("amount")
    private BigDecimal amount;

    @JsonProperty("appliedAmount")
    private BigDecimal appliedAmount;

    @JsonProperty("unappliedAmount")
    private BigDecimal unappliedAmount;

    @JsonProperty("refundAmount")
    private BigDecimal refundAmount;

    @JsonProperty("creditBalanceAmount")
    private BigDecimal creditBalanceAmount;

    @JsonProperty("currency")
    private String currency;

    @JsonProperty("effectiveDate")
    private String effectiveDate;

    @JsonProperty("comment")
    private String comment;

    @JsonProperty("paymentMethodId")
    private String paymentMethodId;

    @JsonProperty("paymentMethodSnapshotId")
    private String paymentMethodSnapshotId;

    @JsonProperty("authTransactionId")
    private String authTransactionId;

    @JsonProperty("bankIdentificationNumber")
    private String bankIdentificationNumber;

    @JsonProperty("gatewayId")
    private String gatewayId;

    @JsonProperty("paymentGatewayNumber")
    private String paymentGatewayNumber;

    @JsonProperty("gatewayOrderId")
    private String gatewayOrderId;

    @JsonProperty("gatewayResponse")
    private String gatewayResponse;

    @JsonProperty("gatewayResponseCode")
    private String gatewayResponseCode;

    @JsonProperty("gatewayState")
    private String gatewayState;

    @JsonProperty("markedForSubmissionOn")
    private String markedForSubmissionOn;

    @JsonProperty("referenceId")
    private String referenceId;

    @JsonProperty("secondPaymentReferenceId")
    private String secondPaymentReferenceId;

    @JsonProperty("softDescriptor")
    private String softDescriptor;

    @JsonProperty("softDescriptorPhone")
    private String softDescriptorPhone;

    @JsonProperty("submittedOn")
    private String submittedOn;

    @JsonProperty("settledOn")
    private String settledOn;

    @JsonProperty("cancelledOn")
    private String cancelledOn;

    @JsonProperty("createdDate")
    private String createdDate;

    @JsonProperty("createdById")
    private String createdById;

    @JsonProperty("updatedDate")
    private String updatedDate;

    @JsonProperty("updatedById")
    private String updatedById;

    @JsonProperty("hostResponseCode__c")
    private String hostResponseCode;

    @JsonProperty("TransactionType__c")
    private String transactionType;

    @JsonProperty("associationResponseCode__c")
    private String associationResponseCode;

    @JsonProperty("TestingCustom__c")
    private String testingCustom;

    @JsonProperty("financeInformation")
    private FinanceInformation financeInformation;

    @JsonProperty("gatewayReconciliationStatus")
    private String gatewayReconciliationStatus;

    @JsonProperty("gatewayReconciliationReason")
    private String gatewayReconciliationReason;

    @JsonProperty("payoutId")
    private String payoutId;

    @JsonProperty("paymentScheduleNumber")
    private String paymentScheduleNumber;

    @JsonProperty("paymentOption")
    private List<Object> paymentOption;
}
