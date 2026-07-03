package com.lenz.kloud.dto.zuora.subscription.updateQuantity;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.lenz.kloud.dto.zuora.subscription.create.TriggerDate;
import lombok.Data;

import java.util.List;

@Data
public class UpdateQuantityOrderAction {

    @JsonProperty("type")
    private String type; // "UpdateProduct"

    @JsonProperty("triggerDates")
    private List<TriggerDate> triggerDates;

    @JsonProperty("updateProduct")
    private UpdateProductPayload updateProduct;
}
