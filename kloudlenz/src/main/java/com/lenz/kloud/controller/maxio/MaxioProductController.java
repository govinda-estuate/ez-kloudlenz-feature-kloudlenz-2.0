package com.lenz.kloud.controller.maxio;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.service.maxio.MaxioProductService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

@CrossOrigin(origins = "*", allowedHeaders = "*")
@RestController
@RequestMapping("${maxio.api.base-path}/product")
public class MaxioProductController {

    private final MaxioProductService maxioProductService;
    private static final Logger logger = LoggerFactory.getLogger(MaxioProductController.class);

    public MaxioProductController(MaxioProductService maxioProductService) {
        this.maxioProductService = maxioProductService;
    }

    @GetMapping("/getProducts")
    public Mono<ApiResponseWrapper> getProducts(@RequestParam(value = "accountId", required = false) String accountId) {
        logger.info("Request received to fetch all products");
        return maxioProductService.getProducts(accountId);
    }
}
