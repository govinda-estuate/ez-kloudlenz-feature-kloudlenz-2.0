package com.lenz.kloud.dto.zuora.subscription.currentPlan;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class Tier {

    @JsonProperty("tier")
    private Integer tier;

    @JsonProperty("startingUnit")
    private BigDecimal startingUnit;

    @JsonProperty("endingUnit")
    private BigDecimal endingUnit;

    @JsonProperty("price")
    private BigDecimal price;

    @JsonProperty("priceFormat")
    private String priceFormat;
}
