package com.lenz.kloud.dto.zuora.subscription.updateTerms;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class TermsAndConditions {

    @JsonProperty("lastTerm")
    private LastTerm lastTerm;

    @JsonProperty("renewalTerms")
    private List<RenewalTerm> renewalTerms;

    @JsonProperty("renewalSetting")
    private String renewalSetting;

    @JsonProperty("autoRenew")
    private Boolean autoRenew;
}
