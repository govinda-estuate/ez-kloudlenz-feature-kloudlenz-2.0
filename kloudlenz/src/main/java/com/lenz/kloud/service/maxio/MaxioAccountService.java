package com.lenz.kloud.service.maxio;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.MaxioSignUp;
import com.lenz.kloud.dto.zuora.Login;
import reactor.core.publisher.Mono;

public interface MaxioAccountService {
    Mono<ApiResponseWrapper> createAccount(MaxioSignUp maxioSignUp);

    Mono<ApiResponseWrapper> getAccountDetails(String accountId);

    Mono<ApiResponseWrapper> getAccountHierarchy(String accountId);
}
