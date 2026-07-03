package com.lenz.kloud.service.maxio.impl;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lenz.kloud.config.MaxioConfig;
import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.AccountWrapper;
import com.lenz.kloud.dto.maxio.MaxioAccount;
import com.lenz.kloud.dto.maxio.MaxioSignUp;
import com.lenz.kloud.dto.maxio.account.MaxioAccountCreationResponse;
import com.lenz.kloud.dto.maxio.account.MaxioAccountCreationResponseWrapper;
import com.lenz.kloud.dto.maxio.account.MaxioAccountDetailsResponse;
import com.lenz.kloud.entity.AccountCreation;
import com.lenz.kloud.repository.AccountRepository;
import com.lenz.kloud.service.maxio.MaxioAccountService;
import com.lenz.kloud.util.maxio.MaxioWebClientUtil;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class MaxioAccountServiceImpl implements MaxioAccountService {

    private final AccountRepository accountRepository;
    private final MaxioConfig maxioConfig;
    private final PasswordEncoder passwordEncoder;
    private final MaxioWebClientUtil webClientUtil;
    private static final Logger logger = LoggerFactory.getLogger(MaxioAccountServiceImpl.class);

    public MaxioAccountServiceImpl(AccountRepository accountRepository,
            MaxioConfig maxioConfig,
            PasswordEncoder passwordEncoder, MaxioWebClientUtil maxioWebClientUtil) {
        this.accountRepository = accountRepository;
        this.maxioConfig = maxioConfig;
        this.passwordEncoder = passwordEncoder;
        this.webClientUtil = maxioWebClientUtil;
    }

    public Mono<ApiResponseWrapper> createAccount(MaxioSignUp maxioSignUp) {
        MaxioAccount maxioAccountDTO = new MaxioAccount();
        maxioAccountDTO.setFirstName(maxioSignUp.getFirstName());
        maxioAccountDTO.setLastName(maxioSignUp.getLastName());
        maxioAccountDTO.setEmail(maxioSignUp.getEmail());
        maxioAccountDTO.setCountry(maxioSignUp.getCountry());
        maxioAccountDTO.setState(maxioSignUp.getState());

        AccountWrapper accountWrapper = new AccountWrapper();
        accountWrapper.setCustomer(maxioAccountDTO);

        return Mono.fromCallable(() -> accountRepository.existsByUserEmail(maxioSignUp.getEmail()))
                .subscribeOn(Schedulers.boundedElastic())
                .flatMap(exists -> {
                    if (exists) {
                        return Mono.error(new RuntimeException("Email is already registered. Please login instead."));
                    }
                    return webClientUtil.post(maxioConfig.getCustomerAccount(), accountWrapper,
                            MaxioAccountCreationResponseWrapper.class, null);
                })
                .flatMap(response -> {
                    MaxioAccountCreationResponse data = response.getCustomer();
                    data.setSuccess(true);

                    AccountCreation entity = new AccountCreation();
                    entity.setPlatform(maxioSignUp.getPlatform());
                    entity.setUserEmail(maxioSignUp.getEmail());
                    entity.setAccountId(data.getAccountId());
                    entity.setAccountNumber(data.getAccountId());
                        entity.setRole(maxioSignUp.getRole() != null
                            ? maxioSignUp.getRole()
                            : com.lenz.kloud.entity.AccountRole.USER);
                    entity.setUserPassword(passwordEncoder.encode(maxioSignUp.getUserPassword()));

                    return Mono.fromCallable(() -> accountRepository.save(entity))
                            .subscribeOn(Schedulers.boundedElastic())
                            .then(Mono.just(new ApiResponseWrapper(
                                    "Maxio account created successfully",
                                    HttpStatus.OK.value(),
                                    data)));
                });
    }

    @Override
    public Mono<ApiResponseWrapper> getAccountDetails(String accountId) {
        return webClientUtil
                .get(maxioConfig.getAccountDetails(), MaxioAccountDetailsResponse.class, null, null, accountId)
                .flatMap(account -> Mono.just(new ApiResponseWrapper(
                        "Maxio account details fetched successfully",
                        HttpStatus.OK.value(),
                        account)));
    }

    @Override
    public Mono<ApiResponseWrapper> getAccountHierarchy(String accountId) {
        return fetchAllCustomers()
                .map(allCustomers -> {
                    ObjectMapper mapper = new ObjectMapper();
                    mapper.configure(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES, false);

                    List<MaxioAccountDetailsResponse> customerList = allCustomers.stream()
                            .map(data -> mapper.convertValue(data, MaxioAccountDetailsResponse.class))
                            .collect(Collectors.toList());

                    // Find parent account
                    MaxioAccountDetailsResponse parentAccount = customerList.stream()
                            .filter(customer -> customer.getCustomer().getId().equals(Long.parseLong(accountId)))
                            .findFirst()
                            .orElse(null);

                    // Filter child accounts
                    List<MaxioAccountDetailsResponse> childAccounts = customerList.stream()
                            .filter(customer -> {
                                Long parentId = customer.getCustomer().getParent_id();
                                return parentId != null && parentId.toString().equals(accountId);
                            })
                            .collect(Collectors.toList());

                    Map<String, Object> hierarchyData = new HashMap<>();
                    hierarchyData.put("parent", parentAccount);
                    hierarchyData.put("children", childAccounts);
                    hierarchyData.put("childCount", childAccounts.size());

                    return ApiResponseWrapper.builder()
                            .statusCode(HttpStatus.OK.value())
                            .message("Account hierarchy retrieved successfully")
                            .data(hierarchyData)
                            .build();
                })
                .onErrorResume(error -> {
                    logger.error("Error retrieving account hierarchy for accountId: {}", accountId, error);
                    return Mono.just(ApiResponseWrapper.builder()
                            .statusCode(HttpStatus.INTERNAL_SERVER_ERROR.value())
                            .message("Failed to retrieve child accounts: " + error.getMessage())
                            .data(null)
                            .build());
                });
    }

    // Method to fetch all customers from all pages
    private Mono<List<Map<String, Object>>> fetchAllCustomers() {
        return fetchCustomersPage(1, new ArrayList<>());
    }

    private Mono<List<Map<String, Object>>> fetchCustomersPage(int page,
            List<Map<String, Object>> accumulatedCustomers) {
        Map<String, String> queryParams = new HashMap<>();
        queryParams.put("page", String.valueOf(page));
        queryParams.put("per_page", "200");

        return webClientUtil.get(maxioConfig.getCustomerAccount(), Object.class, null, queryParams)
                .flatMap(response -> {
                    if (response instanceof List) {
                        List<Map<String, Object>> customers = (List<Map<String, Object>>) response;

                        if (customers.isEmpty()) {
                            // No more pages, return accumulated results
                            return Mono.just(accumulatedCustomers);
                        }

                        // Add current page customers to accumulated list
                        accumulatedCustomers.addAll(customers);

                        logger.info("Fetched page {} with {} customers. Total so far: {}",
                                page, customers.size(), accumulatedCustomers.size());

                        // Fetch next page recursively
                        return fetchCustomersPage(page + 1, accumulatedCustomers);
                    } else {
                        return Mono.just(accumulatedCustomers);
                    }
                })
                .onErrorResume(error -> {
                    logger.warn("Error fetching page {}: {}", page, error.getMessage());
                    // Return what we have so far on error
                    return Mono.just(accumulatedCustomers);
                });
    }
}
