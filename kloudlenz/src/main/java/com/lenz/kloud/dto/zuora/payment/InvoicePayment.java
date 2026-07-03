package com.lenz.kloud.dto.zuora.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class InvoicePayment {
    @JsonProperty("invoiceId")
    private String invoiceId;

    @JsonProperty("amount")
    private BigDecimal amount;
}
