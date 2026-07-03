package com.lenz.kloud.dto.maxio.invoice;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioInvoice {

    @JsonProperty("uid")
    private String invoiceNumber;

    @JsonProperty("customer_id")
    private String customerId;

    @JsonProperty("issue_date")
    private String invoiceDate;

    @JsonProperty("due_date")
    private String dueDate;

    @JsonProperty("total_amount")
    private String amount;

    @JsonProperty("due_amount")
    private String balance;

    @JsonProperty("refund_amount")
    private String refundAmount;

    @JsonProperty("status")
    private String status;

    @JsonProperty("customer")
    private MaxioInvoiceCustomer customer;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class MaxioInvoiceCustomer {
        @JsonProperty("first_name")
        private String firstName;

        @JsonProperty("last_name")
        private String lastName;

        @JsonProperty("organization")
        private String organization;

        public String getAccountName() {
            if (organization != null && !organization.isEmpty()) {
                return organization;
            }
            return (firstName != null ? firstName : "") + " " + (lastName != null ? lastName : "");
        }
    }
}
