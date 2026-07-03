package com.lenz.kloud.dto.zuora.subscription.create;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class RatePlan {

    @JsonProperty("productRatePlanId")
    private String productRatePlanId;
}
