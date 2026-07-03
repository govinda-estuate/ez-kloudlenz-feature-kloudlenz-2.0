package com.lenz.kloud.dto.zuora.subscription.create;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class CreateSubscription {

    @JsonProperty("terms")
    private Terms terms;

    @JsonProperty("subscribeToRatePlans")
    private List<RatePlan> subscribeToRatePlans;
}
