package com.lenz.kloud.dto.zuora.subscription.create;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class RenewalTerm {

    @JsonProperty("period")
    private Integer period;

    @JsonProperty("periodType")
    private String periodType;
}
