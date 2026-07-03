package com.lenz.kloud.dto.zuora.subscription.updateTerms;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class TriggerDate {

    @JsonProperty("name")
    private String name;        // ContractEffective, ServiceActivation, CustomerAcceptance

    @JsonProperty("triggerDate")
    private String triggerDate; // yyyy-MM-dd
}
