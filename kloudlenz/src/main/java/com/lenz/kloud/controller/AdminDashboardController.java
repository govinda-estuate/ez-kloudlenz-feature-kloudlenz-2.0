package com.lenz.kloud.controller;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.entity.AccountRole;
import com.lenz.kloud.entity.BillingPlatform;
import com.lenz.kloud.entity.PaymentPageConfig;
import com.lenz.kloud.entity.PlatformConfig;
import com.lenz.kloud.entity.SystemConfig;
import com.lenz.kloud.repository.AccountRepository;
import com.lenz.kloud.repository.BillingPlatformRepository;
import com.lenz.kloud.repository.PaymentPageConfigRepository;
import com.lenz.kloud.repository.SystemConfigRepository;
import com.lenz.kloud.service.PlatformConfigService;
import jakarta.annotation.PostConstruct;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.util.Arrays;
import java.util.List;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("/api/v1/admin/dashboard")
public class AdminDashboardController {

        private final AccountRepository accountRepository;
        private final BillingPlatformRepository billingPlatformRepository;
        private final SystemConfigRepository systemConfigRepository;
        private final PaymentPageConfigRepository paymentPageConfigRepository;
        private final PlatformConfigService platformConfigService;

        public AdminDashboardController(AccountRepository accountRepository,
                        BillingPlatformRepository billingPlatformRepository,
                        SystemConfigRepository systemConfigRepository,
                        PaymentPageConfigRepository paymentPageConfigRepository,
                        PlatformConfigService platformConfigService) {
                this.accountRepository = accountRepository;
                this.billingPlatformRepository = billingPlatformRepository;
                this.systemConfigRepository = systemConfigRepository;
                this.paymentPageConfigRepository = paymentPageConfigRepository;
                this.platformConfigService = platformConfigService;
        }

        @PostConstruct
        public void seedPlatforms() {
                Mono.fromCallable(() -> {
                        if (billingPlatformRepository.count() == 0) {
                                List<BillingPlatform> platforms = Arrays.asList(
                                                new BillingPlatform(null, "Zuora"),
                                                new BillingPlatform(null, "Maxio"),
                                                new BillingPlatform(null, "Recurly"),
                                                new BillingPlatform(null, "Chargebee"));
                                billingPlatformRepository.saveAll(platforms);
                        }
                        return true;
                }).subscribeOn(Schedulers.boundedElastic()).subscribe();
        }

        @GetMapping("/me/{email}")
        public Mono<ResponseEntity<ApiResponseWrapper>> getAdminDetails(@PathVariable String email) {
                return Mono.fromCallable(() -> accountRepository.findFirstByUserEmail(email))
                                .subscribeOn(Schedulers.boundedElastic())
                                .map(opt -> opt.filter(account -> AccountRole.ADMIN.equals(account.getRole()))
                                                .map(account -> {
                                                        account.setUserPassword(null);
                                                        return ResponseEntity
                                                                        .ok(new ApiResponseWrapper("Admin details fetched",
                                                                                        HttpStatus.OK.value(), account));
                                                }).orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                                                                .body(new ApiResponseWrapper("Admin not found",
                                                                                HttpStatus.NOT_FOUND.value(), null))));
        }

        @GetMapping("/platforms")
        public Mono<ResponseEntity<ApiResponseWrapper>> getPlatforms() {
                return Mono.fromCallable(() -> billingPlatformRepository.findAll())
                                .subscribeOn(Schedulers.boundedElastic())
                                .map(platforms -> ResponseEntity
                                                .ok(new ApiResponseWrapper("Platforms fetched", HttpStatus.OK.value(),
                                                                platforms)));
        }

        @GetMapping("/configured-platforms")
        public Mono<ResponseEntity<ApiResponseWrapper>> getConfiguredPlatforms() {
                return Mono.fromCallable(() -> systemConfigRepository.findAll())
                                .subscribeOn(Schedulers.boundedElastic())
                                .map(systems -> {
                                        List<String> platforms = systems.stream()
                                                        .map(SystemConfig::getPlatformName)
                                                        .distinct()
                                                        .toList();
                                        return ResponseEntity.ok(
                                                        new ApiResponseWrapper("Configured platforms fetched",
                                                                        HttpStatus.OK.value(), platforms));
                                });
        }

        @GetMapping("/systems/{adminId}")
        public Mono<ResponseEntity<ApiResponseWrapper>> getSystems(@PathVariable Long adminId) {
                return Mono.fromCallable(() -> systemConfigRepository.findByAdminId(adminId))
                                .subscribeOn(Schedulers.boundedElastic())
                                .map(systems -> ResponseEntity
                                                .ok(new ApiResponseWrapper("Systems fetched", HttpStatus.OK.value(),
                                                                systems)));
        }

        @PostMapping("/systems")
        public Mono<ResponseEntity<ApiResponseWrapper>> createSystem(@RequestBody SystemConfig config) {
                return Mono.fromCallable(() -> systemConfigRepository.save(config))
                                .subscribeOn(Schedulers.boundedElastic())
                                .map(saved -> ResponseEntity.ok(
                                                new ApiResponseWrapper("System created", HttpStatus.OK.value(), saved)))
                                .onErrorResume(e -> Mono.just(ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                                                .body(new ApiResponseWrapper(
                                                                "Failed to create system: " + e.getMessage(),
                                                                HttpStatus.INTERNAL_SERVER_ERROR.value(), null))));
        }

        @PutMapping("/systems/{id}")
        public Mono<ResponseEntity<ApiResponseWrapper>> updateSystem(@PathVariable Long id,
                        @RequestBody SystemConfig config) {
                return Mono.fromCallable(() -> systemConfigRepository.findById(id))
                                .subscribeOn(Schedulers.boundedElastic())
                                .flatMap(opt -> {
                                        if (opt.isPresent()) {
                                                SystemConfig existing = opt.get();
                                                existing.setPlatformName(config.getPlatformName());
                                                existing.setAccountName(config.getAccountName());
                                                existing.setTenantId(config.getTenantId());
                                                existing.setBaseUrl(config.getBaseUrl());
                                                existing.setClientId(config.getClientId());
                                                existing.setClientSecret(config.getClientSecret());
                                                return Mono.fromCallable(() -> systemConfigRepository.save(existing))
                                                                .subscribeOn(Schedulers.boundedElastic())
                                                                .map(saved -> ResponseEntity
                                                                                .ok(new ApiResponseWrapper(
                                                                                                "System updated",
                                                                                                HttpStatus.OK.value(),
                                                                                                saved)));
                                        }
                                        return Mono.just(ResponseEntity.status(HttpStatus.NOT_FOUND)
                                                        .body(new ApiResponseWrapper("System not found",
                                                                        HttpStatus.NOT_FOUND.value(), null)));
                                });
        }

        @DeleteMapping("/systems/{id}")
        public Mono<ResponseEntity<ApiResponseWrapper>> deleteSystem(@PathVariable Long id) {
                return Mono.fromCallable(() -> {
                        systemConfigRepository.deleteById(id);
                        return true;
                }).subscribeOn(Schedulers.boundedElastic())
                                .map(res -> ResponseEntity.ok(
                                                new ApiResponseWrapper("System deleted", HttpStatus.OK.value(), null)));
        }

        @GetMapping("/payment-pages/{adminId}")
        public Mono<ResponseEntity<ApiResponseWrapper>> getPaymentPageConfigs(@PathVariable Long adminId) {
                return Mono.fromCallable(() -> paymentPageConfigRepository.findAll())
                                .subscribeOn(Schedulers.boundedElastic())
                                .map(configs -> ResponseEntity
                                                .ok(new ApiResponseWrapper("Payment page configs fetched",
                                                                HttpStatus.OK.value(), configs)));
        }

        @PostMapping("/payment-pages")
        public Mono<ResponseEntity<ApiResponseWrapper>> createPaymentPageConfig(@RequestBody PaymentPageConfig config) {
                return Mono.fromCallable(() -> paymentPageConfigRepository.save(config))
                                .subscribeOn(Schedulers.boundedElastic())
                                .map(saved -> ResponseEntity
                                                .ok(new ApiResponseWrapper("Payment page config created",
                                                                HttpStatus.OK.value(), saved)));
        }

        @PutMapping("/payment-pages/{id}")
        public Mono<ResponseEntity<ApiResponseWrapper>> updatePaymentPageConfig(@PathVariable Long id,
                        @RequestBody PaymentPageConfig config) {
                return Mono.fromCallable(() -> paymentPageConfigRepository.findById(id))
                                .subscribeOn(Schedulers.boundedElastic())
                                .flatMap(opt -> {
                                        if (opt.isPresent()) {
                                                PaymentPageConfig existing = opt.get();
                                                existing.setPlatform(config.getPlatform());
                                                existing.setType(config.getType());
                                                existing.setPageId(config.getPageId());
                                                return Mono.fromCallable(
                                                                () -> paymentPageConfigRepository.save(existing))
                                                                .subscribeOn(Schedulers.boundedElastic())
                                                                .map(saved -> ResponseEntity.ok(
                                                                                new ApiResponseWrapper(
                                                                                                "Payment config updated",
                                                                                                HttpStatus.OK.value(),
                                                                                                saved)));
                                        }
                                        return Mono.just(ResponseEntity.status(HttpStatus.NOT_FOUND)
                                                        .body(new ApiResponseWrapper("Config not found",
                                                                        HttpStatus.NOT_FOUND.value(), null)));
                                });
        }

        @DeleteMapping("/payment-pages/{id}")
        public Mono<ResponseEntity<ApiResponseWrapper>> deletePaymentPageConfig(@PathVariable Long id) {
                return Mono.fromCallable(() -> {
                        paymentPageConfigRepository.deleteById(id);
                        return true;
                }).subscribeOn(Schedulers.boundedElastic())
                                .map(res -> ResponseEntity
                                                .ok(new ApiResponseWrapper("Payment config deleted",
                                                                HttpStatus.OK.value(), null)));
        }

        // ==================== Platform Configuration Endpoints ====================

        /**
         * Get current platform configuration (default platform)
         */
        @GetMapping("/platform-config")
        public Mono<ResponseEntity<ApiResponseWrapper>> getPlatformConfig() {
                return Mono.fromCallable(() -> {
                        String defaultPlatform = platformConfigService.getDefaultPlatform();
                        var config = platformConfigService.getPlatformConfig();
                        return new java.util.HashMap<String, Object>() {
                                {
                                        put("defaultPlatform", defaultPlatform);
                                        put("config", config.orElse(null));
                                }
                        };
                }).subscribeOn(Schedulers.boundedElastic())
                                .map(data -> ResponseEntity.ok(
                                                new ApiResponseWrapper("Platform config fetched", HttpStatus.OK.value(),
                                                                data)));
        }

        /**
         * Set the global default platform (maxio or zuora)
         */
        @PostMapping("/platform-config")
        public Mono<ResponseEntity<ApiResponseWrapper>> setDefaultPlatform(@RequestBody PlatformConfig request) {
                return Mono.fromCallable(() -> {
                        if (request.getDefaultPlatform() == null || request.getDefaultPlatform().isBlank()) {
                                throw new IllegalArgumentException("defaultPlatform is required");
                        }
                        String platform = request.getDefaultPlatform().toLowerCase();
                        if (!platform.equals("maxio") && !platform.equals("zuora")) {
                                throw new IllegalArgumentException("Platform must be 'maxio' or 'zuora'");
                        }
                        return platformConfigService.setDefaultPlatform(platform, request.getAdminId());
                }).subscribeOn(Schedulers.boundedElastic())
                                .map(saved -> ResponseEntity.ok(
                                                new ApiResponseWrapper(
                                                                "Default platform set to " + saved.getDefaultPlatform(),
                                                                HttpStatus.OK.value(), saved)))
                                .onErrorResume(e -> Mono.just(ResponseEntity.badRequest()
                                                .body(new ApiResponseWrapper("Failed: " + e.getMessage(),
                                                                HttpStatus.BAD_REQUEST.value(), null))));
        }
}
