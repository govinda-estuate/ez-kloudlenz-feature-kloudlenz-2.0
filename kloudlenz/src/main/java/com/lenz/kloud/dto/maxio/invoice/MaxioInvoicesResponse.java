package com.lenz.kloud.dto.maxio.invoice;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioInvoicesResponse {

    @JsonProperty("invoices")
    private List<MaxioInvoice> invoices;

    @JsonProperty("meta")
    private Meta meta;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Meta {
        @JsonProperty("status_code")
        private Integer statusCode;

        @JsonProperty("total_invoice_count")
        private Integer totalInvoiceCount;

        @JsonProperty("current_page")
        private Integer currentPage;
    }
}
