package com.lenz.kloud.dto.maxio.payment;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioTransactionWrapper {
    private MaxioTransaction transaction;
}
