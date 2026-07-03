package com.lenz.kloud.dto.zuora.subscription.update;

import com.lenz.kloud.dto.zuora.subscription.create.TriggerDate;
import lombok.Data;

import java.util.List;
@Data
public class OrderAction {
    private String type;
    private List<TriggerDate> triggerDates;
    private AddProduct addProduct;
    private RemoveProduct removeProduct;
    @Data
    public static class RemoveProduct {
        private String ratePlanId;

    }
}