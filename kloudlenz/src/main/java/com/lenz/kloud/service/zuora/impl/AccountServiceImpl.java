package com.lenz.kloud.service.zuora.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.lenz.kloud.config.ZuoraConfig;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.SignUp;
import com.lenz.kloud.dto.zuora.account.*;
import com.lenz.kloud.dto.zuora.account.details.AccountDetailsResponse;
import com.lenz.kloud.entity.AccountCreation;
import com.lenz.kloud.repository.AccountRepository;
import com.lenz.kloud.resilience.ResilienceEnabledService;
import com.lenz.kloud.resilience.ResilienceFallbacks;
import com.lenz.kloud.service.zuora.AccountService;
import com.lenz.kloud.util.zuora.ResponseType;
import com.lenz.kloud.util.zuora.WebClientUtil;
import com.lenz.kloud.util.zuora.ZuoraResponseParser;
import io.github.resilience4j.circuitbreaker.CircuitBreaker;
import io.github.resilience4j.ratelimiter.RateLimiter;
import io.github.resilience4j.retry.Retry;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
public class AccountServiceImpl extends ResilienceEnabledService implements AccountService {
        private static final Logger logger = LoggerFactory.getLogger(AccountServiceImpl.class);

        private final AccountRepository accountRepository;
        private final ZuoraConfig zuoraConfig;
        private final PasswordEncoder passwordEncoder;

        public AccountServiceImpl(ResilienceFallbacks fallbacks,
                        RateLimiter rateLimiter,
                        CircuitBreaker circuitBreaker,
                        Retry retry,
                        WebClientUtil webClientUtil,
                        ZuoraResponseParser responseParser, AccountRepository accountRepository,
                        ZuoraConfig zuoraConfig,
                        PasswordEncoder passwordEncoder) {
                super(webClientUtil, responseParser, fallbacks, rateLimiter, circuitBreaker, retry);
                this.accountRepository = accountRepository;
                this.zuoraConfig = zuoraConfig;
                this.passwordEncoder = passwordEncoder;
        }

        @Override
        public Mono<ApiResponseWrapper> createAccount(SignUp signUp) {

                return Mono.fromCallable(() -> accountRepository.existsByUserEmail(signUp.getUserEmail()))
                                .subscribeOn(Schedulers.boundedElastic())
                                .flatMap(exists -> {
                                        if (exists) {
                                                return Mono.error(new RuntimeException(
                                                                "Email is already registered. Please login instead."));
                                        }

                                        AccountCreationRequest accountCreationRequest = new AccountCreationRequest();
                                        accountCreationRequest.setName(signUp.getName());
                                        accountCreationRequest.setCurrency(signUp.getCurrency());
                                        accountCreationRequest.setAutoPay(signUp.getAutoPay());
                                        accountCreationRequest.setBillCycleDay(signUp.getBillCycleDay());
                                        accountCreationRequest.setBillToContact(signUp.getBillToContact());

                                        return executePost(
                                                        zuoraConfig.getCreateAccount(),
                                                        accountCreationRequest,
                                                        AccountCreationResponse.class,
                                                        ResponseType.ACCOUNT_CREATION, null,
                                                        "createAccount").flatMap(response -> {
                                                                ObjectMapper mapper = new ObjectMapper();
                                                                AccountCreationResponse data = mapper.convertValue(
                                                                                response.getData(),
                                                                                AccountCreationResponse.class);

                                                                AccountCreation entity = new AccountCreation();
                                                                entity.setAccountId(data.getAccountId());
                                                                entity.setAccountNumber(data.getAccountNumber());
                                                                entity.setPlatform(signUp.getPlatform());
                                                                entity.setUserEmail(signUp.getUserEmail());
                                                                entity.setRole(signUp.getRole() != null
                                                                                ? signUp.getRole()
                                                                                : com.lenz.kloud.entity.AccountRole.USER);

                                                                // Unified login: Check if user already exists on ANY
                                                                // platform to reuse password
                                                                var allUserAccounts = accountRepository
                                                                                .findByUserEmail(signUp.getUserEmail());
                                                                if (!allUserAccounts.isEmpty()) {
                                                                        entity.setUserPassword(allUserAccounts.get(0)
                                                                                        .getUserPassword());
                                                                } else {
                                                                        entity.setUserPassword(passwordEncoder.encode(
                                                                                        signUp.getUserPassword()));
                                                                }

                                                                return Mono.fromCallable(
                                                                                () -> accountRepository.save(entity))
                                                                                .subscribeOn(Schedulers
                                                                                                .boundedElastic())
                                                                                .then(Mono.just(response));
                                                        });
                                });
        }

        @Override
        public Mono<ApiResponseWrapper> getAccountDetails(String accountId) {
                return executeGet(zuoraConfig.getRetrieveAccount() + "/" + accountId,
                                AccountDetailsResponse.class,
                                ResponseType.ACCOUNT_DETAILS,
                                null,
                                "getAccountDetails");
        }

        @Override
        public Mono<ApiResponseWrapper> getChildAccounts(String parentId) {
                logger.info("Executing Zuora query for child accounts of parentId: {}", parentId);
                com.lenz.kloud.dto.zuora.action.ZuoraQueryRequest queryRequest = new com.lenz.kloud.dto.zuora.action.ZuoraQueryRequest();
                String queryString = String.format(
                                "SELECT Id, Name, AccountNumber, Status, Currency, CreatedDate FROM Account WHERE ParentId = '%s'",
                                parentId);
                queryRequest.setQueryString(queryString);

                return executePost(zuoraConfig.getQuery(),
                                queryRequest,
                                com.lenz.kloud.dto.zuora.action.ZuoraQueryResponse.class,
                                ResponseType.QUERY, null,
                                "getChildAccounts");
        }
}
