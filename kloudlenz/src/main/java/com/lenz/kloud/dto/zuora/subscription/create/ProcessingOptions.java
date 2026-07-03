package com.lenz.kloud.dto.zuora.subscription.create;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class ProcessingOptions {

    @JsonProperty("runBilling")
    private boolean runBilling;

    @JsonProperty("collectPayment")
    private boolean collectPayment;
}
