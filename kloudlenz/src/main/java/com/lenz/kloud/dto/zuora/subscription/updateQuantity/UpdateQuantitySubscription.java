package com.lenz.kloud.dto.zuora.subscription.updateQuantity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class UpdateQuantitySubscription {

    @JsonProperty("subscriptionNumber")
    private String subscriptionNumber;

    @JsonProperty("orderActions")
    private List<UpdateQuantityOrderAction> orderActions;
}
