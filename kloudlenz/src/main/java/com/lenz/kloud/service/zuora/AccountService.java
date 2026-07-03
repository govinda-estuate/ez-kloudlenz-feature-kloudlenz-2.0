package com.lenz.kloud.service.zuora;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.Login;
import com.lenz.kloud.dto.zuora.SignUp;
import reactor.core.publisher.Mono;

public interface AccountService {
    Mono<ApiResponseWrapper> createAccount(SignUp signUp);

    Mono<ApiResponseWrapper> getAccountDetails(String accountId);

    Mono<ApiResponseWrapper> getChildAccounts(String parentId);
}
