package com.lenz.kloud.dto.maxio.subscription;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioSubscriptionsResponse {
    private List<MaxioSubscriptionWrapper> subscriptions;
}
