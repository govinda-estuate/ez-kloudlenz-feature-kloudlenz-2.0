package com.lenz.kloud.dto.maxio.refund;

import lombok.Data;

@Data
public class Refund {

    private String uid;
    private Long transactionId;
    private Long paymentId;
    private String memo;
    private String originalAmount;
    private String appliedAmount;
    private String transactionTime;

    private String gatewayTransactionId;
    private String gatewayUsed;
    private String gatewayHandle;

    private Boolean achLateReject;
}
