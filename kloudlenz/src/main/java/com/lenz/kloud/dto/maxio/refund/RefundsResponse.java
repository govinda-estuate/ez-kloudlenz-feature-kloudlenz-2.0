package com.lenz.kloud.dto.maxio.refund;

import lombok.Data;

import java.util.List;

@Data
public class RefundsResponse {
    private List<RefundDetail> refunds;
    private Boolean success;
}
