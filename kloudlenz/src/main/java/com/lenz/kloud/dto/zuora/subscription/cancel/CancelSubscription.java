package com.lenz.kloud.dto.zuora.subscription.cancel;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class CancelSubscription {

    @JsonProperty("cancellationPolicy")
    private String cancellationPolicy;

    @JsonProperty("cancellationEffectiveDate")
    private String cancellationEffectiveDate;
}
