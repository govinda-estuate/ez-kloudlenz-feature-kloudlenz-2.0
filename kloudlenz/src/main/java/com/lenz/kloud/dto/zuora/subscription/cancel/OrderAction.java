package com.lenz.kloud.dto.zuora.subscription.cancel;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.lenz.kloud.dto.zuora.subscription.create.TriggerDate;
import lombok.Data;

import java.util.List;

@Data
public class OrderAction {

    @JsonProperty("type")
    private String type; // "CancelSubscription"

    @JsonProperty("triggerDates")
    private List<TriggerDate> triggerDates;

    @JsonProperty("cancelSubscription")
    private CancelSubscription cancelSubscription;
}
