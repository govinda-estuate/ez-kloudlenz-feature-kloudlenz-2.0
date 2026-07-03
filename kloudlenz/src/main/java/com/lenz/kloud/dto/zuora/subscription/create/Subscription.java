package com.lenz.kloud.dto.zuora.subscription.create;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class Subscription {

    @JsonProperty("orderActions")
    private List<OrderAction> orderActions;
}
