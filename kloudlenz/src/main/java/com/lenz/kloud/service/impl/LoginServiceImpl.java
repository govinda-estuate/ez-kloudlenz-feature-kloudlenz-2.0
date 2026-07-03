package com.lenz.kloud.service.impl;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.ClientResponse;
import com.lenz.kloud.dto.zuora.Login;
import com.lenz.kloud.entity.AccountCreation;
import com.lenz.kloud.repository.AccountRepository;
import com.lenz.kloud.resilience.ResilienceEnabledService;
import com.lenz.kloud.resilience.ResilienceFallbacks;
import com.lenz.kloud.service.LoginService;
import com.lenz.kloud.service.PlatformConfigService;
import com.lenz.kloud.util.zuora.WebClientUtil;
import com.lenz.kloud.util.zuora.ZuoraResponseParser;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.retry.Retry;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.util.Collections;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class LoginServiceImpl extends ResilienceEnabledService implements LoginService {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;
    private final PlatformConfigService platformConfigService;

    public LoginServiceImpl(ResilienceFallbacks fallbacks,
            RateLimiter rateLimiter,
            CircuitBreaker circuitBreaker,
            Retry retry,
            WebClientUtil webClientUtil,
            ZuoraResponseParser responseParser,
            AccountRepository accountRepository,
            PasswordEncoder passwordEncoder,
            PlatformConfigService platformConfigService) {
        super(webClientUtil, responseParser, fallbacks, rateLimiter, circuitBreaker, retry);
        this.accountRepository = accountRepository;
        this.passwordEncoder = passwordEncoder;
        this.platformConfigService = platformConfigService;
    }

    @Override
    public Mono<ApiResponseWrapper> login(Login login) {
        return Mono.fromCallable(() -> accountRepository.findFirstByUserEmail(login.getUserEmail()))
                .subscribeOn(Schedulers.boundedElastic())
                .flatMap(optionalAccount -> {
                    if (optionalAccount.isEmpty()) {
                        return Mono.error(new RuntimeException("User not found"));
                    }
                    AccountCreation account = optionalAccount.get();
                    // Verify the password using BCrypt
                    if (account.getUserPassword() == null
                            || !passwordEncoder.matches(login.getUserPassword(), account.getUserPassword())) {
                        return Mono.error(new RuntimeException("Invalid credentials"));
                    }
                    if (account.getRole() == null) {
                        account.setRole(com.lenz.kloud.entity.AccountRole.USER);
                    }
                    return Mono.just(new ApiResponseWrapper("Login Successful", HttpStatus.OK.value(), account));
                });
    }

    @Override
    public Mono<ApiResponseWrapper> getClientDetails(String userEmail) {
        return Mono.fromCallable(() -> {
            // Get all accounts for this user
            var accounts = accountRepository.findByUserEmail(userEmail);

            if (accounts.isEmpty()) {
                throw new RuntimeException("User not found");
            }

            var accountsWithPlatform = accounts.stream()
                    .filter(acc -> acc.getPlatform() != null && !acc.getPlatform().isBlank())
                    .toList();

            if (accountsWithPlatform.isEmpty()) {
                ClientResponse clientResponse = new ClientResponse();
                clientResponse.setAccounts(Collections.emptyMap());
                clientResponse.setAvailableClients(Collections.emptyList());
                return new ApiResponseWrapper(
                        "No platform configured for user",
                        HttpStatus.OK.value(),
                        clientResponse);
            }

            // Get the global default platform configuration
            String configuredPlatform = platformConfigService.getDefaultPlatform();
            if (configuredPlatform != null) {
                configuredPlatform = configuredPlatform.toLowerCase();
            }

            // Build a map of all accounts (keyed by platform)
            Map<String, ClientResponse.Account> allAccountsMap = accountsWithPlatform.stream()
                    .collect(Collectors.toMap(
                            acc -> acc.getPlatform().toLowerCase(),
                            entity -> {
                                ClientResponse.Account dto = new ClientResponse.Account();
                                dto.setAccountId(entity.getAccountId());
                                dto.setAccountNumber(entity.getAccountNumber());
                                return dto;
                            },
                            (existing, replacement) -> existing));

            // Priority Routing: Check if user has an account on the configured platform
            // (Tie-breaker for legacy data)
                ClientResponse.Account configuredAccount = configuredPlatform != null
                    ? allAccountsMap.get(configuredPlatform)
                    : null;

            ClientResponse clientResponse = new ClientResponse();
            String finalActivePlatform;
            ClientResponse.Account finalActiveAccount;

            if (configuredAccount != null) {
                // Best Case: User has an account on the platform the Admin wants
                finalActivePlatform = configuredPlatform;
                finalActiveAccount = configuredAccount;
            } else {
                // Fallback: User doesn't have an account on the Admin's default platform
                // (e.g. Admin set 'Maxio' but this is an old 'Zuora' user)
                // We pick the first platform they actually have data for.
                var firstAvailable = allAccountsMap.entrySet().iterator().next();
                finalActivePlatform = firstAvailable.getKey();
                finalActiveAccount = firstAvailable.getValue();
            }

            clientResponse.setAccounts(Map.of(finalActivePlatform, finalActiveAccount));
            clientResponse.setAvailableClients(Collections.singletonList(finalActivePlatform));

            return new ApiResponseWrapper(
                    "Account fetched successfully",
                    HttpStatus.OK.value(),
                    clientResponse);
        }).subscribeOn(Schedulers.boundedElastic());
    }

    @Override
    public Mono<String> updatePassword(Login login) {
        return Mono.fromCallable(() -> accountRepository.findByUserEmail(login.getUserEmail()))
                .subscribeOn(Schedulers.boundedElastic())
                .flatMap(accounts -> {
                    if (accounts.isEmpty()) {
                        return Mono.just("User not found");
                    }
                    String encodedPassword = passwordEncoder.encode(login.getUserPassword());
                    accounts.forEach(account -> account.setUserPassword(encodedPassword));
                    accountRepository.saveAll(accounts);
                    return Mono.just("updated");
                });
    }
}
