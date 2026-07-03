package com.lenz.kloud.dto.zuora.subscription.suspend;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class Suspend {

    @JsonProperty("suspendPolicy")
    private String suspendPolicy;         // "SpecificDate"

    @JsonProperty("suspendSpecificDate")
    private String suspendSpecificDate;   // "2025-12-29"
}
