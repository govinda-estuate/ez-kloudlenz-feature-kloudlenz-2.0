package com.lenz.kloud.dto.zuora.invoice;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class Invoice {

    @JsonProperty("id")
    private String id;

    @JsonProperty("accountId")
    private String accountId;

    @JsonProperty("accountNumber")
    private String accountNumber;

    @JsonProperty("accountName")
    private String accountName;

    @JsonProperty("invoiceNumber")
    private String invoiceNumber;

    @JsonProperty("invoiceDate")
    private String invoiceDate;

    @JsonProperty("dueDate")
    private String dueDate;

    @JsonProperty("invoiceTargetDate")
    private String invoiceTargetDate;

    @JsonProperty("amount")
    private BigDecimal amount;

    @JsonProperty("balance")
    private BigDecimal balance;

    @JsonProperty("status")
    private String status;      // Posted

    @JsonProperty("reversed")
    private boolean reversed;

    @JsonProperty("invoiceItems")
    private List<InvoiceItem> invoiceItems;

    @JsonProperty("invoiceFiles")
    private List<InvoiceFile> invoiceFiles;
}
