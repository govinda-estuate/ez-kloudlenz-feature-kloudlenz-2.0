package com.lenz.kloud.dto.zuora;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class CreatePaymentMethod {
    @JsonProperty("accountKey")
    private String accountKey;

    @JsonProperty("type")
    private String type;

    @JsonProperty("cardType")
    private String cardType;

    @JsonProperty("cardNumber")
    private String cardNumber;

    @JsonProperty("expirationMonth")
    private Integer expirationMonth;

    @JsonProperty("expirationYear")
    private Integer expirationYear;

    @JsonProperty("cardHolderInfo")
    private CardHolderInfo cardHolderInfo;
}
