package com.lenz.kloud.dto.zuora.account.details;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;
@Data
public class BillingAndPayment {

    @JsonProperty("autoPay")
    private Boolean autoPay;

    @JsonProperty("paymentMethodCascadingConsent")
    private Boolean paymentMethodCascadingConsent;

    @JsonProperty("defaultPaymentMethodId")
    private String defaultPaymentMethodId;

    @JsonProperty("additionalEmailAddresses")
    private List<String> additionalEmailAddresses;

    @JsonProperty("billCycleDay")
    private Integer billCycleDay;

    @JsonProperty("currency")
    private String currency;

    @JsonProperty("invoiceDeliveryPrefsEmail")
    private Boolean invoiceDeliveryPrefsEmail;

    @JsonProperty("invoiceDeliveryPrefsPrint")
    private Boolean invoiceDeliveryPrefsPrint;

    @JsonProperty("gatewayRoutingEligible")
    private Boolean gatewayRoutingEligible;

    @JsonProperty("paymentTerm")
    private String paymentTerm;

    @JsonProperty("paymentGatewayNumber")
    private String paymentGatewayNumber;

    @JsonProperty("paymentGateway")
    private String paymentGateway;
}
