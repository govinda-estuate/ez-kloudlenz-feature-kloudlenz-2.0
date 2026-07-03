package com.lenz.kloud.dto.maxio.account;

import lombok.Data;

@Data
public class MaxioAccountCreationRequest {
    private String firstName;
    private String lastName;
    private String email;
    private String country;
    private String state;

}
