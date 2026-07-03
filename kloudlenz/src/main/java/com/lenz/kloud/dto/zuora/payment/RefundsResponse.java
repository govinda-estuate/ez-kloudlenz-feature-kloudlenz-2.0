package com.lenz.kloud.dto.zuora.payment;

import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serial;
import java.io.Serializable;
import java.util.List;

@EqualsAndHashCode(callSuper = true)
@Data
public class RefundsResponse extends ApiError implements Serializable {

    /**
     * Serial version UID for ensuring serialization compatibility.
     */
    @Serial
    private static final long serialVersionUID = 1L;
    private List<CreateRefundResponse> refunds;
}

