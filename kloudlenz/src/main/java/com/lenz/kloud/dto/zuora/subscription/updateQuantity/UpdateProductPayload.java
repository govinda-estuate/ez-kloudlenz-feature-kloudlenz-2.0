package com.lenz.kloud.dto.zuora.subscription.updateQuantity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class UpdateProductPayload {

    @JsonProperty("ratePlanId")
    private String ratePlanId;

    @JsonProperty("chargeUpdates")
    private List<ChargeUpdate> chargeUpdates;
}
