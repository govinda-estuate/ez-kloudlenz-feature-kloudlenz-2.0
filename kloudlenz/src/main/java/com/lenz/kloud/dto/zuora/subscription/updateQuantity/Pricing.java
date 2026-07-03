package com.lenz.kloud.dto.zuora.subscription.updateQuantity;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class Pricing {

    @JsonProperty("recurringPerUnit")
    private RecurringPerUnit recurringPerUnit;
}
