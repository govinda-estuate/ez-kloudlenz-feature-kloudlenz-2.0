package com.lenz.kloud.dto.zuora.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.Data;
import lombok.EqualsAndHashCode;

@EqualsAndHashCode(callSuper = true)
@Data
public class PaymentMethodResponse extends ApiError {
    @JsonProperty("defaultPaymentMethodId")
    private String defaultPaymentMethodId;

    @JsonProperty("paymentGateway")
    private String paymentGateway;
    
    @JsonProperty("creditcard")
    private java.util.List<PaymentMethodDetails> creditCard;

    @JsonProperty("creditCards")
    private java.util.List<PaymentMethodDetails> creditCards;

    @JsonProperty("ach")
    private java.util.List<PaymentMethodDetails> ach;

    @JsonProperty("paypal")
    private java.util.List<PaymentMethodDetails> paypal;
}
