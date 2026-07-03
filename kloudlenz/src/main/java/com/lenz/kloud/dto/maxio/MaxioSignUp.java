package com.lenz.kloud.dto.maxio;

import com.lenz.kloud.dto.maxio.account.MaxioAccountCreationRequest;
import com.lenz.kloud.entity.AccountRole;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Data
@EqualsAndHashCode(callSuper = false)
public class MaxioSignUp extends MaxioAccountCreationRequest {
    private String userEmail;
    private String userPassword;
    private String platform;
    private AccountRole role;
}