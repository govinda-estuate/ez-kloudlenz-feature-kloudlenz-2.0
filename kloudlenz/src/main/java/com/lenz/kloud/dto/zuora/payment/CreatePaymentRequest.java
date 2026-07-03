package com.lenz.kloud.dto.zuora.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class CreatePaymentRequest {
    @JsonProperty("accountId")
    private String accountId;

    @JsonProperty("type")
    private String type;

    @JsonProperty("paymentMethodId")
    private String paymentMethodId;

    @JsonProperty("amount")
    private BigDecimal amount;

    @JsonProperty("currency")
    private String currency;

    @JsonProperty("invoices")
    private List<InvoicePayment> invoices;

    // Internal field - will be populated programmatically, not from user input
    @JsonProperty("gatewayId")
    private String gatewayId;
}
