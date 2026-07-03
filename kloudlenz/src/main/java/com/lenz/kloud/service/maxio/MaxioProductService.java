package com.lenz.kloud.service.maxio;

import com.lenz.kloud.dto.ApiResponseWrapper;
import reactor.core.publisher.Mono;

public interface MaxioProductService {
    Mono<ApiResponseWrapper> getProducts(String accountId);
}
