package com.lenz.kloud.dto.zuora.subscription.suspend;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data

public class SuspendOrderRequest {

    @JsonProperty("orderDate")
    private String orderDate;

    @JsonProperty("existingAccountNumber")
    private String existingAccountNumber;

    @JsonProperty("subscriptions")
    private List<Subscription> subscriptions;
}
