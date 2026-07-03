package com.lenz.kloud.controller;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.entity.AccountCreation;
import com.lenz.kloud.entity.AdminUser;
import com.lenz.kloud.service.AdminAuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("/api/v1/admin")
public class AdminAuthController {

    private final AdminAuthService adminAuthService;

    public AdminAuthController(AdminAuthService adminAuthService) {
        this.adminAuthService = adminAuthService;
    }

    @PostMapping("/signup")
    public Mono<ResponseEntity<ApiResponseWrapper>> signup(@RequestBody AdminUser adminUser) {
        return adminAuthService.signup(adminUser)
                .map(savedAccount -> {
                    sanitizeAccount(savedAccount);
                    return ResponseEntity.ok(
                            new ApiResponseWrapper("Admin created successfully", HttpStatus.OK.value(), savedAccount));
                })
                .onErrorResume(e -> Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body(new ApiResponseWrapper("Signup failed: " + e.getMessage(),
                                HttpStatus.INTERNAL_SERVER_ERROR.value(), null))));
    }

    @PostMapping("/login")
    public Mono<ResponseEntity<ApiResponseWrapper>> login(@RequestBody AdminUser loginRequest) {
        return adminAuthService.login(loginRequest.getEmail(), loginRequest.getPassword())
                                .map(account -> {
                                        sanitizeAccount(account);
                                        return ResponseEntity
                                                        .ok(new ApiResponseWrapper("Login successful", HttpStatus.OK.value(), account));
                                })
                .defaultIfEmpty(ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(new ApiResponseWrapper("Invalid credentials", HttpStatus.UNAUTHORIZED.value(), null)));
    }

        private void sanitizeAccount(AccountCreation account) {
                if (account != null) {
                        account.setUserPassword(null);
                }
        }
}
