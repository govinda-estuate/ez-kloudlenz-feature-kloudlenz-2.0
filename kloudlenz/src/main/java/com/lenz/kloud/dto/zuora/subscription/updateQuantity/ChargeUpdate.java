package com.lenz.kloud.dto.zuora.subscription.updateQuantity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class ChargeUpdate {

    @JsonProperty("chargeNumber")
    private String chargeNumber;

    @JsonProperty("effectiveDate")
    private EffectiveDate effectiveDate;

    @JsonProperty("pricing")
    private Pricing pricing;
}
