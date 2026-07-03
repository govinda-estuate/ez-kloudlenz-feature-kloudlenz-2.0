package com.lenz.kloud.dto.maxio.subscription;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MaxioUpdateSubscriptionRequestWrapper {
    @JsonProperty("subscription_id")
    private String subscriptionId;
    
    private MaxioUpdateSubscriptionRequest subscription;
}
