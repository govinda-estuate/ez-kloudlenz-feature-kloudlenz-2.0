package com.lenz.kloud.util.zuora;

import com.lenz.kloud.dto.ApiResponseWrapper;
import com.lenz.kloud.dto.zuora.error.ApiError;
import com.lenz.kloud.exception.RetryableApiException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import reactor.core.publisher.Mono;

import java.util.Set;

/**
 * Utility class for parsing Zuora API responses and generating
 * standardized {@link ApiResponseWrapper}.
 * <p>
 * Handles success responses, error mapping, and retryable errors.
 */
@Component
public class ZuoraResponseParser {

    private static final Logger log = LoggerFactory.getLogger(ZuoraResponseParser.class);

    /**
     * Error codes for which a retry should be attempted
     */
    private static final Set<Integer> RETRYABLE_ERROR_CODES = Set.of(60, 61); // Internal error, Temporary error

    /**
     * Parses a Zuora API response and wraps it in an {@link ApiResponseWrapper}.
     * <p>
     * Success responses are logged and returned directly. Retryable errors
     * trigger a {@link RetryableApiException}. Non-retryable errors are
     * converted to a standard error response.
     *
     * @param responseDTO the API response DTO to parse
     * @param type        the {@link ResponseType} representing the operation
     * @param <R>         the type of the API response DTO
     * @return a Mono emitting a wrapped API response or an error for retryable
     *         failures
     */
    public <R extends ApiError> Mono<ApiResponseWrapper> parseResponse(R responseDTO, ResponseType type) {
        if (responseDTO.isSuccess()) {
            String identifier = getIdentifier(responseDTO);
            log.debug("{} {}", type.getSuccessMessage(), identifier);
            return Mono.just(new ApiResponseWrapper(type.getSuccessMessage(), HttpStatus.OK.value(), responseDTO));
        } else {
            // Safe handling for missing error details
            int errorCode = 500; // Default to Internal Server Error
            String errorMessage = "Unknown Zuora Error";

            if (responseDTO.getReasons() != null && !responseDTO.getReasons().isEmpty()) {
                errorCode = responseDTO.getReasons().getFirst().getCode() % 100;
                errorMessage = responseDTO.getReasons().getFirst().getMessage();
            }

            log.error("{} failed with error code {}: {}", type.name(), errorCode, errorMessage);

            if (RETRYABLE_ERROR_CODES.contains(errorCode)) {
                return Mono.error(new RetryableApiException(
                        String.format("Retryable API error occurred: %s (code: %d)", errorMessage, errorCode),
                        responseDTO));
            } else {
                return Mono.just(new ApiResponseWrapper(
                        ZuoraErrorParser.resolveStatus(errorCode),
                        errorCode,
                        responseDTO));
            }
        }
    }

    /**
     * Extracts a meaningful identifier from the response DTO for logging.
     * <p>
     * Supports known response types like Order, Payment, Subscription, and Contact.
     *
     * @param responseDTO the response DTO
     * @param <T>         the type of the response DTO
     * @return a string identifier for logging purposes
     */
    private <T> String getIdentifier(T responseDTO) {
        return switch (responseDTO) {
            // case OrderResponse orderResponse -> orderResponse.getAccountNumber();
            default -> responseDTO.toString();
        };
    }
}
