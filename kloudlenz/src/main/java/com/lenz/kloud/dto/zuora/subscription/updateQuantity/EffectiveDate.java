package com.lenz.kloud.dto.zuora.subscription.updateQuantity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class EffectiveDate {

    @JsonProperty("triggerEvent")
    private String triggerEvent; // "ServiceActivation"
}
