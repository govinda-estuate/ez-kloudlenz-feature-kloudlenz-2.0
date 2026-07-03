package com.lenz.kloud.exception;

/**
 * Exception thrown when OAuth token generation fails.
 *
 * <p>This exception indicates that the application was unable to
 * successfully generate an OAuth token, typically due to network,
 * authentication, or configuration issues.</p>
 */
public class TokenGenerationException extends RuntimeException {

    /**
     * Constructs a new TokenGenerationException with the specified detail message.
     *
     * @param message the detail message explaining the failure
     */
    public TokenGenerationException(String message) {
        super(message);
    }

    /**
     * Constructs a new TokenGenerationException with the specified detail message and cause.
     *
     * @param message the detail message explaining the failure
     * @param cause   the underlying cause of the failure
     */
    public TokenGenerationException(String message, Throwable cause) {
        super(message, cause);
    }
}
