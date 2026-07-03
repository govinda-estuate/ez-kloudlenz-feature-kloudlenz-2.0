package com.lenz.kloud.dto.maxio.refund;

import lombok.Data;

@Data
public class PaymentMethod {
    private String details;
    private String kind;
    private String memo;
    private String type;
}
