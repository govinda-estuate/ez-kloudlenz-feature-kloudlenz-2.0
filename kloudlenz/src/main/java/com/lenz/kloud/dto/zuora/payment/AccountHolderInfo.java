package com.lenz.kloud.dto.zuora.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class AccountHolderInfo {
    @JsonProperty("accountHolderName")
    private String accountHolderName;

    @JsonProperty("email")
    private String email;

    @JsonProperty("addressLine1")
    private String addressLine1;

    @JsonProperty("addressLine2")
    private String addressLine2;

    @JsonProperty("zipCode")
    private String zipCode;

    @JsonProperty("city")
    private String city;

    @JsonProperty("country")
    private String country;

    @JsonProperty("state")
    private String state;

    @JsonProperty("phone")
    private String phone;
}
