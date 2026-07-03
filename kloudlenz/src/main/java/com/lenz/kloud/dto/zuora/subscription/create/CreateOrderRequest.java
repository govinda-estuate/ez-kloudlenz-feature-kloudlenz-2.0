package com.lenz.kloud.dto.zuora.subscription.create;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class CreateOrderRequest {

    @JsonProperty("existingAccountNumber")
    private String existingAccountNumber;

    @JsonProperty("orderDate")
    private String orderDate;

    @JsonProperty("subscriptions")
    private List<Subscription> subscriptions;

    @JsonProperty("processingOptions")
    private ProcessingOptions processingOptions;
}
