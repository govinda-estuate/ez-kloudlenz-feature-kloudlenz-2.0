package com.lenz.kloud.dto.maxio.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CompositePaymentResponse {

    @JsonProperty("customer_id")
    private Long customerId;

    @JsonProperty("invoices")
    private List<InvoiceListResponse.Invoice> invoices;

    @JsonProperty("payment_profiles")
    private List<PaymentProfilesListResponse.PaymentProfile> paymentProfiles;

    @JsonProperty("payment_result")
    private MakePaymentResponse paymentResult;

    @JsonProperty("message")
    private String message;
}
