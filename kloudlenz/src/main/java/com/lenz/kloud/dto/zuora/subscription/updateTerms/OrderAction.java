package com.lenz.kloud.dto.zuora.subscription.updateTerms;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class OrderAction {

    @JsonProperty("type")
    private String type; // TermsAndConditions

    @JsonProperty("triggerDates")
    private List<TriggerDate> triggerDates;

    @JsonProperty("termsAndConditions")
    private TermsAndConditions termsAndConditions;
}
