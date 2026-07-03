package com.lenz.kloud.dto.maxio.subscription;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MaxioCreateSubscriptionRequestWrapper {
    private MaxioCreateSubscriptionRequest subscription;
}
