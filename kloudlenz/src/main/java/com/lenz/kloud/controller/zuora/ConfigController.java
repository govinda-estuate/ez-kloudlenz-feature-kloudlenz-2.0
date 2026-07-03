package com.lenz.kloud.controller.zuora;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.entity.PaymentPageConfig;
import com.lenz.kloud.repository.PaymentPageConfigRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;
import reactor.core.scheduler.Schedulers;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("/api/v1/zuora/config")
@RequiredArgsConstructor
@Slf4j
public class ConfigController {

    private final PaymentPageConfigRepository paymentPageConfigRepository;

    @GetMapping("/payment-pages")
    public Mono<ApiResponseWrapper> getPaymentPageConfig() {
        log.info("Request received for payment page configuration");
        return Mono.fromCallable(() -> {
            List<PaymentPageConfig> configs = paymentPageConfigRepository.findByPlatform("Zuora");
            Map<String, String> configMap = new HashMap<>();

            for (PaymentPageConfig config : configs) {
                if ("CreditCard".equalsIgnoreCase(config.getType())) {
                    configMap.put("creditCardId", config.getPageId());
                } else if ("ACH".equalsIgnoreCase(config.getType())) {
                    configMap.put("achId", config.getPageId());
                }
            }
            return configMap;
        }).subscribeOn(Schedulers.boundedElastic())
                .map(configMap -> new ApiResponseWrapper("Configuration fetched successfully", 200, configMap));
    }
}
