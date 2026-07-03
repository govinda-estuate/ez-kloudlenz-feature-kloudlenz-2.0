package com.lenz.kloud.dto.zuora;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class CardHolderInfo {
    @JsonProperty("cardHolderName")
    private String cardHolderName;

    @JsonProperty("addressLine1")
    private String addressLine1;

    @JsonProperty("addressLine2")
    private String addressLine2;

    @JsonProperty("city")
    private String city;

    @JsonProperty("state")
    private String state;

    @JsonProperty("zipCode")
    private String zipCode;

    @JsonProperty("country")
    private String country;

    @JsonProperty("email")
    private String email;

    @JsonProperty("phone")
    private String phone;
}
