package com.lenz.kloud.dto.zuora.subscription.create;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class OrderAction {

    @JsonProperty("type")
    private String type; // CreateSubscription

    @JsonProperty("triggerDates")
    private List<TriggerDate> triggerDates;

    @JsonProperty("createSubscription")
    private CreateSubscription createSubscription;
}
