package com.lenz.kloud.dto.zuora.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class FinanceInformation {
    @JsonProperty("bankAccountAccountingCode")
    private String bankAccountAccountingCode;

    @JsonProperty("bankAccountAccountingCodeType")
    private String bankAccountAccountingCodeType;

    @JsonProperty("unappliedPaymentAccountingCode")
    private String unappliedPaymentAccountingCode;

    @JsonProperty("unappliedPaymentAccountingCodeType")
    private String unappliedPaymentAccountingCodeType;

    @JsonProperty("transferredToAccounting")
    private String transferredToAccounting;
}
