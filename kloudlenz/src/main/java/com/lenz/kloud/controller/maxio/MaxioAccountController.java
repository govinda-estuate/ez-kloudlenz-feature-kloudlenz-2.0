package com.lenz.kloud.controller.maxio;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.maxio.MaxioSignUp;
import com.lenz.kloud.service.maxio.MaxioAccountService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import reactor.core.publisher.Mono;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("${maxio.api.base-path}/account")
public class MaxioAccountController {

    private final MaxioAccountService maxioAccountService;

    private static final Logger logger = LoggerFactory.getLogger(MaxioAccountController.class);

    public MaxioAccountController(MaxioAccountService maxioAccountService) {
        this.maxioAccountService = maxioAccountService;
    }

    @PostMapping("/create")
    public Mono<ApiResponseWrapper> createAccount(@RequestBody MaxioSignUp maxioSignUp) {
        if (maxioSignUp == null || maxioSignUp.getEmail() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Account data is required");
        }
        logger.info("Request received to create account in Maxio/Chargify");

        return maxioAccountService.createAccount(maxioSignUp);
    }

    @GetMapping("/getAccountDetails/{accountId}")
    public Mono<ApiResponseWrapper> getAccountDetails(@PathVariable String accountId) {
        logger.info("Request received to get account details from maxio for accountId: {}", accountId);
        return maxioAccountService.getAccountDetails(accountId);
    }

    @GetMapping("/getAccountHierarchy/{accountId}")
    public Mono<ApiResponseWrapper> getAccountHierarchy(@PathVariable String accountId) {
        logger.info("Request received to get account hierarchy from maxio for accountId: {}", accountId);
        return maxioAccountService.getAccountHierarchy(accountId);
    }
}
