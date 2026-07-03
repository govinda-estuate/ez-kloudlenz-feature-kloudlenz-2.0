package com.lenz.kloud.dto.zuora.payment;

import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = true)
public class ZuoraSuccessResponse extends ApiError {
    private boolean success;
}
