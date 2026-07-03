package com.lenz.kloud.dto.zuora.subscription.updateTerms;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class Subscription {

    @JsonProperty("subscriptionNumber")
    @JsonAlias("referenceNumber")
    private String subscriptionNumber;

    @JsonProperty("orderActions")
    private List<OrderAction> orderActions;
}
