package com.lenz.kloud.util.zuora;

import com.lenz.kloud.config.ZuoraConfig;
import com.lenz.kloud.dto.token.OAuthTokenResponse;
import com.lenz.kloud.dto.zuora.token.TokenError;
import com.lenz.kloud.exception.TokenGenerationException;
import com.lenz.kloud.exception.TokenParsingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

/**
 * Utility class for generating OAuth tokens using a reactive WebClient.
 * <p>
 * This utility is responsible only for token generation. Token caching
 * and reuse are handled by {@code OAuthTokenServiceImpl}.
 */
@Component
public class OAuthTokenUtil {

    private static final Logger logger = LoggerFactory.getLogger(OAuthTokenUtil.class);

    private static final ObjectMapper objectMapper = new ObjectMapper();

    private final WebClient webClient;

    private final ZuoraConfig zuoraConfig;

    /**
     * Constructs a new {@code OAuthTokenUtil}.
     *
     * @param zuoraConfig the Zuora configuration properties
     */
    public OAuthTokenUtil(ZuoraConfig zuoraConfig) {
        this.zuoraConfig = zuoraConfig;
        this.webClient = WebClient.builder()
                .baseUrl(zuoraConfig.getBaseUrl())
                .build();
    }

    /**
     * Generates an OAuth token reactively using client credentials.
     * <p>
     * This method performs only token generation. Token caching must be
     * handled externally (e.g., by {@code OAuthTokenServiceImpl}).
     *
     * @param clientId     the client identifier
     * @param clientSecret the client secret
     * @return a {@link Mono} emitting {@link OAuthTokenResponse} on success,
     * or an error if token generation or parsing fails
     */
    public Mono<OAuthTokenResponse> generateToken(String clientId, String clientSecret) {
        if (clientId == null || clientId.trim().isEmpty()) {
            return Mono.error(new IllegalArgumentException("Client ID cannot be null or empty"));
        }
        if (clientSecret == null || clientSecret.trim().isEmpty()) {
            return Mono.error(new IllegalArgumentException("Client secret cannot be null or empty"));
        }

        logger.info("Starting OAuth token generation for clientId: {}", clientId);

        return Mono.fromCallable(() -> buildRequestBody(clientId, clientSecret))
                .doOnNext(requestBody -> logger.debug("Request body built for OAuth token generation"))
                .flatMap(requestBody ->
                        webClient.post()
                                .uri(zuoraConfig.getOauthToken())
                                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                                .body(BodyInserters.fromFormData(requestBody))
                                .accept(MediaType.APPLICATION_JSON)
                                .retrieve()
                                // Handle HTTP error responses
                                .onStatus(HttpStatusCode::isError, resp ->
                                        resp.bodyToMono(String.class)
                                                .defaultIfEmpty("")
                                                .flatMap(body -> {
                                                    logger.error(
                                                            "Received error response while generating token for clientId {}: status={}, body={}",
                                                            clientId, resp.statusCode(), body);
                                                    return Mono.error(new TokenGenerationException(
                                                            "OAuth server returned status " + resp.statusCode() + ": " + body));
                                                })
                                )
                                .bodyToMono(String.class)
                                .doOnNext(response -> logger.info("Received OAuth response from server for clientId: {}", clientId))
                                .flatMap(this::parseOAuthResponse)
                                .doOnSuccess(token -> logger.info("OAuth token successfully generated for clientId: {}", clientId))
                                .onErrorMap(ex -> {
                                    if (ex instanceof TokenGenerationException || ex instanceof TokenParsingException) {
                                        return ex;
                                    }
                                    logger.error("Error generating OAuth token for clientId {}: {}", clientId, ex.getMessage(), ex);
                                    return new TokenGenerationException("Failed to generate OAuth token: " + ex.getMessage(), ex);
                                })
                );
    }

    /**
     * Builds the form-encoded request body for the OAuth token request.
     *
     * @param clientId     the client identifier
     * @param clientSecret the client secret
     * @return a {@link MultiValueMap} representing form data
     */
    private MultiValueMap<String, String> buildRequestBody(String clientId, String clientSecret) {
        MultiValueMap<String, String> formData = new LinkedMultiValueMap<>();
        formData.add("grant_type", "client_credentials");
        formData.add("client_id", clientId);
        formData.add("client_secret", clientSecret);

        logger.debug("Built OAuth request body for clientID: {}", clientId);
        return formData;
    }

    /**
     * Parses the raw JSON response from the OAuth server into a DTO.
     * <p>
     * If the response contains an error or lacks an access token,
     * this method will throw a {@link TokenGenerationException} or
     * {@link TokenParsingException}.
     *
     * @param responseBody the raw JSON response from the OAuth server
     * @return a {@link Mono} emitting {@link OAuthTokenResponse}
     */
    private Mono<OAuthTokenResponse> parseOAuthResponse(String responseBody) {
        return Mono.fromCallable(() -> {
            if (responseBody == null || responseBody.trim().isEmpty()) {
                logger.error("Empty response body received from OAuth server");
                throw new TokenParsingException("Empty response body");
            }

            try {
                // Handle error payload
                if (responseBody.contains("error")) {
                    TokenError error = objectMapper.readValue(responseBody, TokenError.class);
                    logger.error("OAuth error: {} - {}", error.error(), error.errorDescription());
                    throw new TokenGenerationException("OAuth error: " + error.errorDescription());
                }

                // Parse successful response
                OAuthTokenResponse tokenResponse =
                        objectMapper.readValue(responseBody, OAuthTokenResponse.class);

                if (tokenResponse.accessToken() == null || tokenResponse.accessToken().trim().isEmpty()) {
                    logger.error("Access token is missing or empty in OAuth response");
                    throw new TokenParsingException("Access token is missing in response");
                }

                logger.info("Successfully parsed OAuth response (accessToken length: {})",
                        tokenResponse.accessToken().length());
                return tokenResponse;

            } catch (TokenParsingException parsingError) {
                throw parsingError;
            } catch (Exception ex) {
                throw new TokenParsingException("Failed to parse OAuth response", ex);
            }
        });
    }
}