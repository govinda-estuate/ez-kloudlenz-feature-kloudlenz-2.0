package com.lenz.kloud.dto.maxio.refund;

import lombok.Data;

@Data
public class Payment {

    private String uid;
    private String transactionTime;
    private String memo;
    private String originalAmount;
    private String appliedAmount;

    private PaymentMethod paymentMethod;

    private Long transactionId;
    private Boolean prepayment;
    private String receivedOn;

    private String gatewayTransactionId;
    private String gatewayUsed;
    private String gatewayHandle;
}
