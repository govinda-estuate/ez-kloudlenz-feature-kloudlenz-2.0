package com.lenz.kloud.util.maxio;

import com.lenz.kloud.config.MaxioConfig;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.util.UriBuilder;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;

@Component
public class MaxioWebClientUtil {

    private final static String AUTHORIZATION = "Authorization";
    private final static String BASIC = "Basic ";
    private final WebClient webClient;

    private final MaxioConfig maxioConfig;

    public MaxioWebClientUtil(MaxioConfig maxioConfig) {
        this.webClient = WebClient.builder()
                .baseUrl(maxioConfig.getBaseUrl())
                .build();
        this.maxioConfig = maxioConfig;
    }

    public Mono<String> getBasicAuth() {
        String credentials = maxioConfig.getKey() + maxioConfig.getPassword();
        return Mono.just(Base64.getEncoder().encodeToString(credentials.getBytes(StandardCharsets.UTF_8)));
    }

    public <R> Mono<R> get(String uri, Class<R> responseType, Map<String, String> headers, Map<String, String> queryParam, Object... uriVariables) {
        return request(uri, HttpMethod.GET, MediaType.APPLICATION_JSON, null, responseType, headers, queryParam, uriVariables);
    }

    public <T, R> Mono<R> post(String uri, T body, Class<R> responseType, Map<String, String> headers, Object... uriVariables) {
        return request(uri, HttpMethod.POST, MediaType.APPLICATION_JSON, body, responseType, headers, null,uriVariables);
    }

    public <T, R> Mono<R> put(String uri, T body, Class<R> responseType, Map<String, String> headers, Object... uriVariables) {
        return request(uri, HttpMethod.PUT, MediaType.APPLICATION_JSON, body, responseType, headers, null, uriVariables);
    }

    public <T, R> Mono<R> request(
            String uri,
            HttpMethod method,
            MediaType contentType,
            T body,
            Class<R> responseType,
            Map<String, String> headers,
            Map<String, String> queryParams,
            Object... uriVariables
    ) {
        return getBasicAuth()
                .flatMap(token -> {
                    WebClient.RequestBodySpec requestSpec = webClient.method(method)
                            .uri(uriBuilder -> {

                                UriBuilder builder = uriBuilder.path(uri);

                                if (queryParams != null) {
                                    queryParams.forEach(builder::queryParam);
                                }

                                return builder.build(uriVariables);
                            })
                            .header(AUTHORIZATION, BASIC + token)
                            .contentType(contentType)
                            .accept(MediaType.APPLICATION_JSON);

                    if (headers != null) {
                        headers.forEach(requestSpec::header);
                    }

                    WebClient.RequestHeadersSpec<?> spec = body != null ? requestSpec.bodyValue(body) : requestSpec;

                    return spec.exchangeToMono(response -> {
                        if (response.statusCode().isError()) {
                            return response.createException().flatMap(Mono::error);
                        }
                        return response.bodyToMono(responseType);
                    });
                });
    }
}
