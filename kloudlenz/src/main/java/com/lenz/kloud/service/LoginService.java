package com.lenz.kloud.service;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.Login;
import reactor.core.publisher.Mono;

public interface LoginService {
    Mono<ApiResponseWrapper> login(Login login);

    Mono<ApiResponseWrapper> getClientDetails(String userEmail);

    Mono<String> updatePassword(Login login);
}
