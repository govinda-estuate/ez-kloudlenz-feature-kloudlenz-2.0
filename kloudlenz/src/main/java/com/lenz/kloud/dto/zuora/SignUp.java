package com.lenz.kloud.dto.zuora;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.lenz.kloud.dto.zuora.account.AccountCreationRequest;
import com.lenz.kloud.entity.AccountRole;
import lombok.Data;

@Data
public class SignUp extends AccountCreationRequest {
    @JsonProperty("userEmail")
    private String userEmail;

    @JsonProperty("userPassword")
    private String userPassword;

    @JsonProperty("platform")
    private String platform;

    @JsonProperty("role")
    private AccountRole role;
}
