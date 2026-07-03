package com.lenz.kloud.dto.zuora.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class Payment {

    @JsonProperty("id")
    private String id;

    @JsonProperty("accountId")
    private String accountId;

    @JsonProperty("accountNumber")
    private String accountNumber;

    @JsonProperty("accountName")
    private String accountName;

    @JsonProperty("type")
    private String type;                 // External

    @JsonProperty("status")
    private String status;               // Processed / Canceled

    @JsonProperty("paymentNumber")
    private String paymentNumber;

    @JsonProperty("paymentMethodId")
    private String paymentMethodId;

    @JsonProperty("effectiveDate")
    private String effectiveDate;

    @JsonProperty("amount")
    private BigDecimal amount;

    @JsonProperty("paidInvoices")
    private List<PaidInvoice> paidInvoices;
}
