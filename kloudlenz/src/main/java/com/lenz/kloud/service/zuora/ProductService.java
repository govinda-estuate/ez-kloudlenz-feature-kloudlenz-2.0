package com.lenz.kloud.service.zuora;

import com.lenz.kloud.dto.ApiResponseWrapper;
import reactor.core.publisher.Mono;

public interface ProductService {
    Mono<ApiResponseWrapper> getProducts(String accountId);
}
