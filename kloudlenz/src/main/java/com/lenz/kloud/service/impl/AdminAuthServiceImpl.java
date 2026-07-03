package com.lenz.kloud.service.impl;

import com.lenz.kloud.entity.AccountCreation;
import com.lenz.kloud.entity.AccountRole;
import com.lenz.kloud.entity.AdminUser;
import com.lenz.kloud.repository.AccountRepository;
import com.lenz.kloud.service.AdminAuthService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

@Service
public class AdminAuthServiceImpl implements AdminAuthService {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminAuthServiceImpl(AccountRepository accountRepository, PasswordEncoder passwordEncoder) {
        this.accountRepository = accountRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public Mono<AccountCreation> signup(AdminUser adminUser) {
        String email = adminUser.getEmail();
        String password = adminUser.getPassword();

        return Mono.fromCallable(() -> accountRepository.existsByUserEmail(email))
                .subscribeOn(Schedulers.boundedElastic())
                .flatMap(exists -> {
                    if (exists) {
                        return Mono.error(
                                new IllegalArgumentException("Email is already registered. Please login instead."));
                    }

                    // Basic password validation
                    if (password == null || password.length() < 8) {
                        return Mono.error(new IllegalArgumentException("Password must be at least 8 characters long"));
                    }

                    if (!password.matches(".*[a-zA-Z].*") || !password.matches(".*\\d.*")) {
                        return Mono.error(new IllegalArgumentException(
                                "Password must contain at least one letter and one number"));
                    }

                    return Mono.fromCallable(() -> {
                        AccountCreation entity = new AccountCreation();
                        entity.setFirstName(adminUser.getFirstName());
                        entity.setLastName(adminUser.getLastName());
                        entity.setUserEmail(email);
                        entity.setUserPassword(passwordEncoder.encode(password));
                        entity.setRole(AccountRole.ADMIN);
                        return accountRepository.save(entity);
                    }).subscribeOn(Schedulers.boundedElastic());
                });
    }

    @Override
    public Mono<AccountCreation> login(String email, String password) {
        return Mono.fromCallable(() -> accountRepository.findFirstByUserEmail(email))
                .subscribeOn(Schedulers.boundedElastic())
                .flatMap(optionalAccount -> {
                    if (optionalAccount.isPresent()) {
                        AccountCreation account = optionalAccount.get();
                        if (AccountRole.ADMIN.equals(account.getRole())
                                && passwordEncoder.matches(password, account.getUserPassword())) {
                            return Mono.just(account);
                        }
                    }
                    return Mono.empty();
                });
    }
}
