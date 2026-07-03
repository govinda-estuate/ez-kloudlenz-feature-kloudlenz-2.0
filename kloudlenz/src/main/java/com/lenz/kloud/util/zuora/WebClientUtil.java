package com.lenz.kloud.util.zuora;

import com.lenz.kloud.config.ZuoraConfig;
import com.lenz.kloud.service.OAuthTokenService;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.ExchangeStrategies;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.util.UriBuilder;
import reactor.core.publisher.Mono;

import java.util.Map;

/**
 * Utility class for making reactive HTTP requests using {@link WebClient}.
 * <p>
 * Automatically handles OAuth token authorization using {@link OAuthTokenService}.
 * Provides convenience methods for GET, POST, PUT requests, as well as file downloads.
 * </p>
 */
@Component
public class WebClientUtil {

    private final WebClient webClient;
    private final OAuthTokenService oAuthTokenService;

    /**
     * Constructs a new {@code WebClientUtil} with the given Zuora base URL and OAuthTokenService.
     * Configures WebClient with increased buffer size to handle large responses.
     *
     * @param oAuthTokenService the service to obtain OAuth tokens
     * @param zuoraConfig the Zuora configuration containing base URL
     */
    public WebClientUtil(OAuthTokenService oAuthTokenService, ZuoraConfig zuoraConfig) {
        this.oAuthTokenService = oAuthTokenService;

        // Configure ExchangeStrategies with increased buffer size (20MB)
        ExchangeStrategies strategies = ExchangeStrategies.builder()
                .codecs(configurer ->
                        configurer.defaultCodecs().maxInMemorySize(20 * 1024 * 1024)
                )
                .build();

        this.webClient = WebClient.builder()
                .baseUrl(zuoraConfig.getBaseUrl())
                .exchangeStrategies(strategies)
                .build();
    }

    /**
     * Sends a GET request with OAuth authentication.
     *
     * @param uri          the URI path of the request
     * @param responseType the class type of the response
     * @param headers      optional additional HTTP headers
     * @param queryParams  optional query parameters
     * @param uriVariables optional URI variables
     * @param <R>          type of the response
     * @return a {@link Mono} emitting the response of type {@code R}
     */
    public <R> Mono<R> get(String uri, Class<R> responseType, Map<String, String> headers, Map<String, String> queryParams, Object... uriVariables) {
        return request(uri, HttpMethod.GET, MediaType.APPLICATION_JSON, null, responseType, headers, queryParams, uriVariables);
    }

    /**
     * Sends a POST request with OAuth authentication.
     *
     * @param uri          the URI path of the request
     * @param body         the request body
     * @param responseType the class type of the response
     * @param headers      optional additional HTTP headers
     * @param queryParams  optional query parameters
     * @param <T>          type of the request body
     * @param <R>          type of the response
     * @return a {@link Mono} emitting the response of type {@code R}
     */
    public <T, R> Mono<R> post(String uri, T body, Class<R> responseType, Map<String, String> headers, Map<String, String> queryParams) {
        return request(uri, HttpMethod.POST, MediaType.APPLICATION_JSON, body, responseType, headers, queryParams);
    }

    /**
     * Sends a PUT request with OAuth authentication.
     *
     * @param uri          the URI path of the request
     * @param body         the request body
     * @param responseType the class type of the response
     * @param headers      optional additional HTTP headers
     * @param queryParams  optional query parameters
     * @param uriVariables optional URI variables
     * @param <T>          type of the request body
     * @param <R>          type of the response
     * @return a {@link Mono} emitting the response of type {@code R}
     */
    public <T, R> Mono<R> put(String uri, T body, Class<R> responseType, Map<String, String> headers, Map<String, String> queryParams, Object... uriVariables) {
        return request(uri, HttpMethod.PUT, MediaType.APPLICATION_JSON, body, responseType, headers, queryParams, uriVariables);
    }

    /**
     * Downloads a file as byte array with OAuth authentication.
     *
     * @param uri     the URI path of the request
     * @param headers optional additional HTTP headers
     * @return a {@link Mono} emitting the file content as byte array
     */
    public Mono<byte[]> getFile(String uri, Map<String, String> headers) {
        return request(uri, HttpMethod.GET, MediaType.APPLICATION_PDF, null, byte[].class, headers, null);
    }

    /**
     * Core method to send HTTP requests using WebClient with OAuth token authentication.
     * <p>
     * Handles headers, request body, and error responses reactively.
     * </p>
     *
     * @param uri          the URI path of the request
     * @param method       the HTTP method (GET, POST, PUT, etc.)
     * @param contentType  the request content type
     * @param body         optional request body
     * @param responseType the class type of the response
     * @param headers      optional additional HTTP headers
     * @param queryParams  optional query parameters
     * @param uriVariables optional URI variables
     * @param <T>          type of the request body
     * @param <R>          type of the response
     * @return a {@link Mono} emitting the response of type {@code R}
     */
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
        return oAuthTokenService.getToken()
                .flatMap(token -> {
                    WebClient.RequestBodySpec requestSpec = webClient.method(method)
                            .uri(uriBuilder -> {
                                UriBuilder builder = uriBuilder.path(uri);

                                if (queryParams != null) {
                                    queryParams.forEach(builder::queryParam);
                                }

                                return builder.build(uriVariables);
                            })
                            .header("Authorization", "Bearer " + token)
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