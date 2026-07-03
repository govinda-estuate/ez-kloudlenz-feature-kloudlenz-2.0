package com.lenz.kloud.dto.zuora.subscription.update;

import lombok.Data;
@Data
public class ChargeOverride {
    private String productRatePlanChargeId;
    private Pricing pricing;
    @Data
    public static class Pricing {
        private RecurringFlatFee recurringFlatFee;
    }
    @Data
    public static class RecurringFlatFee {
        private Double listPrice;
    }
}