package com.lenz.kloud.dto.maxio.refund;

import lombok.Data;

@Data
public class Customer {
    private Long chargifyId;
    private String firstName;
    private String lastName;
    private String organization;
    private String email;
    private String vatNumber;
    private String reference;
}
