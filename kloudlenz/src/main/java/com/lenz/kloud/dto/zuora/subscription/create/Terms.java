package com.lenz.kloud.dto.zuora.subscription.create;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class Terms {

    @JsonProperty("initialTerm")
    private InitialTerm initialTerm;

    @JsonProperty("renewalSetting")
    private String renewalSetting;

    @JsonProperty("renewalTerms")
    private List<RenewalTerm> renewalTerms;
}
