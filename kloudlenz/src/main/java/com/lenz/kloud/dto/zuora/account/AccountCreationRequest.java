package com.lenz.kloud.dto.zuora.account;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class AccountCreationRequest {

    @JsonProperty("name")
    private String name;

    @JsonProperty("autoPay")
    private Boolean autoPay;

    @JsonProperty("currency")
    private String currency;

    @JsonProperty("billCycleDay")
    private Integer billCycleDay;

    @JsonProperty("billToContact")
    private BillToContact billToContact;

    @Data
    public static class BillToContact {

        @JsonProperty("firstName")
        private String firstName;

        @JsonProperty("lastName")
        private String lastName;

        @JsonProperty("country")
        private String country;

        @JsonProperty("state")
        private String state;
    }
}
