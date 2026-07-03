package com.lenz.kloud.dto.maxio.refund;

import lombok.Data;

@Data
public class Address {
    private String street;
    private String line2;
    private String line3;
    private String city;
    private String state;
    private String zip;
    private String country;
}
