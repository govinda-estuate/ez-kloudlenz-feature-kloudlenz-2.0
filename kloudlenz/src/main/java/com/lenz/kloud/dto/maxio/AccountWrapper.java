package com.lenz.kloud.dto.maxio;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AccountWrapper {

    @JsonProperty("customer")
    private MaxioAccount customer;
}
