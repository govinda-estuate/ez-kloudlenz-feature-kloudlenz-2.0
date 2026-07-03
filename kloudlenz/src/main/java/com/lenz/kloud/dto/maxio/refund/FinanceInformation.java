package com.lenz.kloud.dto.maxio.refund;

import lombok.Data;

@Data
public class FinanceInformation {
    private String bankAccountAccountingCode;
    private String bankAccountAccountingCodeType;
    private String unappliedPaymentAccountingCode;
    private String unappliedPaymentAccountingCodeType;
    private String transferredToAccounting;
}
