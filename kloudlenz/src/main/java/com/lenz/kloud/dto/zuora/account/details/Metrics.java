package com.lenz.kloud.dto.zuora.account.details;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class Metrics {

    @JsonProperty("reservedPaymentAmount")
    private Double reservedPaymentAmount;

    @JsonProperty("unappliedPaymentAmount")
    private Double unappliedPaymentAmount;

    @JsonProperty("balance")
    private Double balance;

    @JsonProperty("totalDebitMemoBalance")
    private Double totalDebitMemoBalance;

    @JsonProperty("totalInvoiceBalance")
    private Double totalInvoiceBalance;

    @JsonProperty("unappliedCreditMemoAmount")
    private Double unappliedCreditMemoAmount;

    @JsonProperty("contractedMrr")
    private Double contractedMrr;

    @JsonProperty("creditBalance")
    private Double creditBalance;

    @JsonProperty("currency")
    private String currency;

}
