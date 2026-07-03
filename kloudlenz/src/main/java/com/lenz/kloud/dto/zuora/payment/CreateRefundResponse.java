package com.lenz.kloud.dto.zuora.payment;

import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;

@EqualsAndHashCode(callSuper = true)
@Data
public class CreateRefundResponse extends ApiError implements Serializable {

    /**
     * Serial version UID for ensuring serialization compatibility.
     */
    @Serial
    private static final long serialVersionUID = 1L;
    private String id;
    private String number;
    private String status;
    private String type;
    private String methodType;
    private String accountId;
    private BigDecimal amount;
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
    private String creditReturnC;
    private FinanceInformation financeInformation;
    private String gatewayReconciliationStatus;
    private String gatewayReconciliationReason;
    private String payoutId;
    private boolean writeOff;
    private String writeOffResults;

    @Data
    public static class FinanceInformation {
        private String bankAccountAccountingCode;
        private String bankAccountAccountingCodeType;
        private String unappliedPaymentAccountingCode;
        private String unappliedPaymentAccountingCodeType;
        private String transferredToAccounting;
    }
}
