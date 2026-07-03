package com.lenz.kloud.controller.zuora;


import com.lenz.kloud.service.OAuthTokenService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

/**
 * Reactive REST Controller for OAuth token operations with Redis caching
 */
@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("${zuora.api.base-path}/oauth")
public class OAuthTokenController {

    private static final Logger logger = LoggerFactory.getLogger(OAuthTokenController.class);

    @Autowired
    private OAuthTokenService oAuthTokenService;

    /**
     * Generate or retrieve OAuth token from Redis cache
     */
    @GetMapping("/token")
    public Mono<String> generateToken() {
        logger.info("Received request to generate/retrieve OAuth token");
        return oAuthTokenService.getToken()
                .doOnSuccess(token -> logger.info("Successfully retrieved OAuth token"))
                .doOnError(error -> logger.error("Error retrieving OAuth token", error));
    }
}