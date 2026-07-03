package com.lenz.kloud.dto.maxio.payment;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MakePaymentResponse {

    @JsonProperty("paid_invoices")
    private List<PaidInvoice> paidInvoices;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class PaidInvoice {

        @JsonProperty("invoice_id")
        private String invoiceId;

        @JsonProperty("status")
        private String status;

        @JsonProperty("due_amount")
        private String dueAmount;

        @JsonProperty("paid_amount")
        private String paidAmount;
    }
}
