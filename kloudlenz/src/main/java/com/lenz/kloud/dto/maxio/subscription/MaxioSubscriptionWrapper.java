package com.lenz.kloud.dto.maxio.subscription;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioSubscriptionWrapper {
    private MaxioSubscription subscription;
}
