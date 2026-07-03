package com.lenz.kloud.dto.zuora.payment;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.Data;
import lombok.EqualsAndHashCode;

@EqualsAndHashCode(callSuper = true)
@Data
@JsonInclude(JsonInclude.Include.NON_NULL)
public class CreatePaymentMethodResponse extends ApiError {
    @JsonProperty("id")
    private String id;

    @JsonProperty("accountKey")
    private String accountKey;
}
