package com.lenz.kloud.exception;


import com.lenz.kloud.dto.ErrorResponse;
import com.lenz.kloud.dto.ValidationErrorResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.bind.support.WebExchangeBindException;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Global exception handler for reactive OAuth token service.
 *
 * <p>This class handles exceptions thrown by controllers and service methods,
 * providing structured error responses for token generation, token parsing,
 * invalid request parameters, and validation errors.</p>
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger logger = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private static final String ERROR_MESSAGE = "error";

    /**
     * Handles exceptions that occur during OAuth token generation.
     *
     * @param ex the TokenGenerationException thrown
     * @return a Mono containing a ResponseEntity with ErrorResponseDTO and HTTP 503
     */
    @ExceptionHandler(TokenGenerationException.class)
    public Mono<ResponseEntity<ErrorResponse>> handleTokenGenerationException(TokenGenerationException ex) {
        logger.error("Token generation failed: {}", ex.getMessage());
        ErrorResponse response = new ErrorResponse(
                ERROR_MESSAGE,
                "Failed to generate OAuth token",
                "token_generation_failed",
                ex.getMessage()
        );

        return Mono.just(ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(response));
    }

    /**
     * Handles exceptions that occur during OAuth token parsing.
     *
     * @param ex the TokenParsingException thrown
     * @return a Mono containing a ResponseEntity with ErrorResponseDTO and HTTP 502
     */
    @ExceptionHandler(TokenParsingException.class)
    public Mono<ResponseEntity<ErrorResponse>> handleTokenParsingException(TokenParsingException ex) {
        logger.error("Token parsing failed: {}", ex.getMessage());
        ErrorResponse response = new ErrorResponse(
                ERROR_MESSAGE,
                "Failed to parse OAuth token response",
                "token_parsing_failed",
                ex.getMessage()
        );
        return Mono.just(ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(response));
    }

    /**
     * Handles illegal argument exceptions, such as invalid client credentials or parameters.
     *
     * @param ex the IllegalArgumentException thrown
     * @return a Mono containing a ResponseEntity with ErrorResponseDTO and HTTP 400
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public Mono<ResponseEntity<ErrorResponse>> handleIllegalArgumentException(IllegalArgumentException ex) {
        logger.error("Invalid argument provided: {}", ex.getMessage());
        ErrorResponse response = new ErrorResponse(
                ERROR_MESSAGE,
                "Invalid request parameters",
                "invalid_parameters",
                ex.getMessage()
        );
        return Mono.just(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response));
    }

    /**
     * Handles validation errors from WebExchangeBindException.
     *
     * <p>Aggregates field errors into a structured ValidationErrorResponse with
     * HTTP 400 status.</p>
     *
     * @param ex the WebExchangeBindException containing validation errors
     * @return a Mono containing a ResponseEntity with ValidationErrorResponse
     */
    @ExceptionHandler(WebExchangeBindException.class)
    public Mono<ResponseEntity<ValidationErrorResponse>> handleValidationErrors(WebExchangeBindException ex) {

        // Collect field errors into a map
        Map<String, String> fieldErrors = new LinkedHashMap<>(); // preserves order if desired
        for (FieldError fe : ex.getBindingResult().getFieldErrors()) {
            fieldErrors.putIfAbsent(fe.getField(),
                    fe.getDefaultMessage() != null ? fe.getDefaultMessage() : "Invalid value");
        }

        // Create the structured response DTO
        ValidationErrorResponse errorResponse = new ValidationErrorResponse(
                HttpStatus.BAD_REQUEST.value(),
                "Validation failed",
                Instant.now(),
                fieldErrors
        );

        return Mono.just(ResponseEntity.status(HttpStatus.BAD_REQUEST).body(errorResponse));
    }
}