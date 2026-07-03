package com.lenz.kloud.dto.zuora.payment;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class CreateRefundRequest {
    private String type;

    private String totalAmount;
}
