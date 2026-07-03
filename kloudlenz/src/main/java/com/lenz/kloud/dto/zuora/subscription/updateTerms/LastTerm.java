package com.lenz.kloud.dto.zuora.subscription.updateTerms;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class LastTerm {

    @JsonProperty("startDate")
    private String startDate;

    @JsonProperty("period")
    private Integer period;

    @JsonProperty("periodType")
    private String periodType; // Month

    @JsonProperty("termType")
    private String termType;   // TERMED
}
