package com.lenz.kloud.dto.zuora.product;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class ProductRatePlan {

    @JsonProperty("id")
    private String id;

    @JsonProperty("status")
    private String status;

    @JsonProperty("name")
    private String name;

    @JsonProperty("description")
    private String description;

    @JsonProperty("effectiveStartDate")
    private String effectiveStartDate;

    @JsonProperty("effectiveEndDate")
    private String effectiveEndDate;

    @JsonProperty("BillingPeriod__c")
    private String BillingPeriod__c;

    @JsonProperty("ProductHirachryLevel__c")
    private String ProductHirachryLevel__c;

    @JsonProperty("productRatePlanNumber")
    private String productRatePlanNumber;

    @JsonProperty("productRatePlanCharges")
    private List<ProductRatePlanCharge> productRatePlanCharges;
}
