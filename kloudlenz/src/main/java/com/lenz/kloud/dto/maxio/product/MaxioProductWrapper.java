package com.lenz.kloud.dto.maxio.product;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioProductWrapper {
    private MaxioProduct product;
}
