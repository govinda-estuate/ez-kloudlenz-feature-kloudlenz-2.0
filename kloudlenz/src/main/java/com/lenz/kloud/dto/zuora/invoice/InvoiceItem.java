package com.lenz.kloud.dto.zuora.invoice;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class InvoiceItem {

    @JsonProperty("id")
    private String id;

    @JsonProperty("subscriptionId")
    private String subscriptionId;

    @JsonProperty("subscriptionName")
    private String subscriptionName;

    @JsonProperty("productName")
    private String productName;

    @JsonProperty("chargeName")
    private String chargeName;

    @JsonProperty("chargeType")
    private String chargeType;      // Recurring

    @JsonProperty("processingType")
    private String processingType;  // Charge

    @JsonProperty("serviceStartDate")
    private String serviceStartDate;

    @JsonProperty("serviceEndDate")
    private String serviceEndDate;

    @JsonProperty("chargeAmount")
    private BigDecimal chargeAmount;

    @JsonProperty("taxAmount")
    private BigDecimal taxAmount;

    @JsonProperty("quantity")
    private BigDecimal quantity;
}
