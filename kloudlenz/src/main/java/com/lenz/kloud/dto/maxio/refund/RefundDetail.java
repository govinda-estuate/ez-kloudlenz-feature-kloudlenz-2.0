package com.lenz.kloud.dto.maxio.refund;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class RefundDetail {
    private String id;
    private String number;
    private String status;
    private String type;
    private String methodType;
    private String accountId;
    private String amount;
    private String refundDate;
    private String comment;
    private String paymentMethodId;
    private String paymentMethodSnapshotId;
    private String paymentId;
    private String paymentNumber;
    private String creditMemoId;
    private String reasonCode;
    private String gatewayId;
    private String paymentGatewayNumber;
    private String gatewayResponse;
    private String gatewayResponseCode;
    private String gatewayState;
    private String markedForSubmissionOn;
    private String referenceId;
    private String secondRefundReferenceId;
    private String softDescriptor;
    private String softDescriptorPhone;
    private String submittedOn;
    private String settledOn;
    private String cancelledOn;
    private String createdDate;
    private String createdById;
    private String updatedDate;
    private String updatedById;
    private String refundTransactionTime;

    @JsonProperty("CreditReturn__c")
    private String creditReturn;

    private FinanceInformation financeInformation;
    private String gatewayReconciliationStatus;
    private String gatewayReconciliationReason;
    private String payoutId;
}
