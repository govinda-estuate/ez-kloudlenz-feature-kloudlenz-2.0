package com.lenz.kloud.dto.maxio.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentProfileRequest {

    @JsonProperty("payment_profile")
    private PaymentProfile paymentProfile;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class PaymentProfile {

        @JsonProperty("first_name")
        private String firstName;

        @JsonProperty("last_name")
        private String lastName;

        @JsonProperty("card_number")
        private String cardNumber;

        @JsonProperty("card_type")
        private String cardType;

        @JsonProperty("expiration_month")
        private Integer expirationMonth;

        @JsonProperty("expiration_year")
        private Integer expirationYear;

        @JsonProperty("customer_id")
        private Long customerId;

        @JsonProperty("billing_address")
        private String billingAddress;

        @JsonProperty("billing_city")
        private String billingCity;

        @JsonProperty("billing_state")
        private String billingState;

        @JsonProperty("billing_zip")
        private String billingZip;

        @JsonProperty("billing_country")
        private String billingCountry;

        @JsonProperty("billing_address_2")
        private String billingAddress2;

        @JsonProperty("payment_type")
        private String paymentType;

        @JsonProperty("cvv")
        private String cvv;
    }
}
