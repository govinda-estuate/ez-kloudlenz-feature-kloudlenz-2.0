package com.lenz.kloud.controller;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.Login;
import com.lenz.kloud.service.LoginService;
import com.lenz.kloud.service.PlatformConfigService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("/api/v1/account")
public class LoginController {
    private final LoginService loginService;
    private final PlatformConfigService platformConfigService;
    private static final Logger logger = LoggerFactory.getLogger(LoginController.class);

    public LoginController(LoginService loginService, PlatformConfigService platformConfigService) {
        this.loginService = loginService;
        this.platformConfigService = platformConfigService;
    }

    @GetMapping("/platform-config")
    public Mono<ResponseEntity<ApiResponseWrapper>> getPublicPlatformConfig() {
        return Mono.fromCallable(() -> {
            String defaultPlatform = platformConfigService.getDefaultPlatform();
            return ResponseEntity.ok(
                    new ApiResponseWrapper("Platform configuration fetched", HttpStatus.OK.value(), defaultPlatform));
        });
    }

    @PostMapping("/login")
    public Mono<ApiResponseWrapper> login(@RequestBody Login login) {
        logger.info("Request received to login the user");
        return loginService.login(login);
    }

    @GetMapping("/getClientDetails/{userEmail}")
    public Mono<ApiResponseWrapper> getClientDetails(@PathVariable String userEmail) {
        logger.info("Request received to getClientDetails");
        return loginService.getClientDetails(userEmail);
    }

    @PostMapping("/updatePassword")
    public Mono<String> updatePassword(@RequestBody Login login) {
        logger.info("Request received to update password for user: {}", login.getUserEmail());
        return loginService.updatePassword(login);
    }
}
