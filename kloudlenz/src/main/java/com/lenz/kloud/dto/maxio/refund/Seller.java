package com.lenz.kloud.dto.maxio.refund;

import lombok.Data;

@Data
public class Seller {
    private String name;
    private Address address;
    private String phone;
    private String taxId;
}
