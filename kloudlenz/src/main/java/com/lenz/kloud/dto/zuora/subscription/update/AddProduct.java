package com.lenz.kloud.dto.zuora.subscription.update;

import lombok.Data;

import java.util.List;
@Data
public class AddProduct {
    private String productRatePlanId;
    private List<ChargeOverride> chargeOverrides;
}