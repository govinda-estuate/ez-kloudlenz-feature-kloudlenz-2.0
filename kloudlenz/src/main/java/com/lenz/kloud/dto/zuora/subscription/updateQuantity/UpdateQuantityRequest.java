package com.lenz.kloud.dto.zuora.subscription.updateQuantity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class UpdateQuantityRequest {

    @JsonProperty("orderDate")
    private String orderDate;

    @JsonProperty("existingAccountNumber")
    private String existingAccountNumber;

    @JsonProperty("subscriptions")
    private List<UpdateQuantitySubscription> subscriptions;
}
