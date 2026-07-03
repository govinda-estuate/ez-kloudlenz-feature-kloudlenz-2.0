package com.lenz.kloud.dto.zuora.subscription.create;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class TriggerDate {

    @JsonProperty("name")
    private String name;

    @JsonProperty("triggerDate")
    private String triggerDate;
}
