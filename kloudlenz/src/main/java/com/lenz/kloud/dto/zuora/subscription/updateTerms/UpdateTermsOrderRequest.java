package com.lenz.kloud.dto.zuora.subscription.updateTerms;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class UpdateTermsOrderRequest {

    @JsonProperty("orderDate")
    private String orderDate;

    @JsonProperty("existingAccountNumber")
    private String existingAccountNumber;

    @JsonProperty("subscriptions")
    private List<Subscription> subscriptions;
}
