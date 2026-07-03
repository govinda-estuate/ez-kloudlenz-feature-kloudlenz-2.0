package com.lenz.kloud.dto.zuora.product;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class Pricing {

    @JsonProperty("currency")
    private String currency;

    @JsonProperty("price")
    private Double price;

    @JsonProperty("tiers")
    private List<Tier> tiers;

    @JsonProperty("includedUnits")
    private Double includedUnits;

    @JsonProperty("discountPercentage")
    private Double discountPercentage;

    @JsonProperty("discountAmount")
    private Double discountAmount;
}
