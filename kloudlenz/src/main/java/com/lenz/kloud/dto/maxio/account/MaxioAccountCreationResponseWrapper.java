package com.lenz.kloud.dto.maxio.account;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class MaxioAccountCreationResponseWrapper {
    @JsonProperty("customer")
    private MaxioAccountCreationResponse customer;
}
