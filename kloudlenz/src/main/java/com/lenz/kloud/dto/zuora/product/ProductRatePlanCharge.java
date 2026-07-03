package com.lenz.kloud.dto.zuora.product;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class ProductRatePlanCharge {

    @JsonProperty("id")
    private String id;

    @JsonProperty("name")
    private String name;

    @JsonProperty("type")
    private String type;        // Usage / Recurring

    @JsonProperty("model")
    private String model;       // Tiered / FlatFee

    @JsonProperty("uom")
    private String uom;

    @JsonProperty("pricingSummary")
    private List<String> pricingSummary;

    @JsonProperty("pricing")
    private List<Pricing> pricing;

    @JsonProperty("billingPeriod")
    private String billingPeriod;

    @JsonProperty("billingTiming")
    private String billingTiming;

    @JsonProperty("triggerEvent")
    private String triggerEvent;

    @JsonProperty("taxable")
    private Boolean taxable;

    @JsonProperty("isPrepaid")
    private Boolean isPrepaid;

    @JsonProperty("productRatePlanChargeNumber")
    private String productRatePlanChargeNumber;
}
