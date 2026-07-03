package com.lenz.kloud.service;

import com.lenz.kloud.entity.AccountCreation;
import com.lenz.kloud.entity.AdminUser;
import reactor.core.publisher.Mono;

public interface AdminAuthService {
    Mono<AccountCreation> signup(AdminUser adminUser);

    Mono<AccountCreation> login(String email, String password);
}
