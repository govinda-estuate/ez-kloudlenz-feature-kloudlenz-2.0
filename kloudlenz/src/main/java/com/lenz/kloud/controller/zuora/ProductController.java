package com.lenz.kloud.controller.zuora;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.service.zuora.ProductService;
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
@RequestMapping("${zuora.api.base-path}/product")
public class ProductController {
    private final ProductService productService;
    private static final Logger logger = LoggerFactory.getLogger(ProductController.class);

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping("/getProducts")
    public Mono<ApiResponseWrapper> getProducts(@RequestParam(value = "accountId", required = false) String accountId) {
        logger.info("Request received to fetch product catalog from Zuora");
        return productService.getProducts(accountId);
    }
}
