package com.lenz.kloud.dto.maxio.invoice;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioInvoiceSimplified {

    @JsonProperty("invoiceNumber")
    private String invoiceNumber;

    @JsonProperty("accountName")
    private String accountName;

    @JsonProperty("invoiceDate")
    private String invoiceDate;

    @JsonProperty("dueDate")
    private String dueDate;

    @JsonProperty("amount")
    private String amount;

    @JsonProperty("balance")
    private String balance;

    @JsonProperty("status")
    private String status;

    @JsonProperty("refundAmount")
    private String refundAmount;

    @JsonProperty("uid")
    private String uid;

    public static MaxioInvoiceSimplified fromMaxioInvoice(MaxioInvoice invoice) {
        MaxioInvoiceSimplified simplified = new MaxioInvoiceSimplified();
        simplified.setInvoiceNumber(invoice.getInvoiceNumber());
        simplified.setAccountName(invoice.getCustomer() != null ? invoice.getCustomer().getAccountName() : "");
        simplified.setInvoiceDate(invoice.getInvoiceDate());
        simplified.setDueDate(invoice.getDueDate());
        simplified.setAmount(invoice.getAmount());
        simplified.setBalance(invoice.getBalance());
        simplified.setStatus(invoice.getStatus());
        simplified.setRefundAmount(invoice.getRefundAmount());
        simplified.setUid(invoice.getInvoiceNumber());
        return simplified;
    }
}
