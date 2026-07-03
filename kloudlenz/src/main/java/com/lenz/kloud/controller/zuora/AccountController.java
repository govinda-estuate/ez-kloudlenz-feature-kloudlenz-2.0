package com.lenz.kloud.controller.zuora;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.Login;
import com.lenz.kloud.dto.zuora.SignUp;
import com.lenz.kloud.service.zuora.AccountService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("${zuora.api.base-path}/account")
public class AccountController {

    private final AccountService accountService;
    private static final Logger logger = LoggerFactory.getLogger(AccountController.class);

    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    @PostMapping("/create")
    public Mono<ApiResponseWrapper> createAccount(@RequestBody SignUp signUp) {
        logger.info("Request received to create the account in Zuora");
        return accountService.createAccount(signUp);
    }

    @GetMapping("/getAccountDetails/{accountId}")
    public Mono<ApiResponseWrapper> getAccountDetails(@PathVariable String accountId) {
        logger.info("Request received to get account details from Zuora for accountId: {}", accountId);
        return accountService.getAccountDetails(accountId);
    }

    @GetMapping("/getChildAccounts/{parentId}")
    public Mono<ApiResponseWrapper> getChildAccounts(@PathVariable String parentId) {
        logger.info("Request received to get child accounts from Zuora for parentId: {}", parentId);
        return accountService.getChildAccounts(parentId);
    }
}
