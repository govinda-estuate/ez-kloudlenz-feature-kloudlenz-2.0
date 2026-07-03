package com.lenz.kloud.dto.maxio.payment;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class PaymentProfilesListResponse {

    @JsonProperty("payment_profile")
    private PaymentProfile paymentProfile;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class PaymentProfile {

        @JsonProperty("id")
        private Long id;

        @JsonProperty("first_name")
        private String firstName;

        @JsonProperty("last_name")
        private String lastName;

        @JsonProperty("masked_card_number")
        private String maskedCardNumber;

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

        @JsonProperty("created_at")
        private String createdAt;

        @JsonProperty("updated_at")
        private String updatedAt;

        @JsonProperty("disabled")
        private Boolean disabled;

        @JsonProperty("vault_token")
        private String vaultToken;

        @JsonProperty("current_vault")
        private String currentVault;
    }
}
