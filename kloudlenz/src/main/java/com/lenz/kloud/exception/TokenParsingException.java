package com.lenz.kloud.exception;

/**
 * Exception thrown when parsing of an OAuth token response fails.
 *
 * <p>This exception indicates that the application was unable to
 * correctly interpret the token response, often due to invalid JSON,
 * missing fields, or unexpected response formats.</p>
 */
public class TokenParsingException extends RuntimeException {

    /**
     * Constructs a new TokenParsingException with the specified detail message.
     *
     * @param message the detail message explaining the parsing failure
     */
    public TokenParsingException(String message) {
        super(message);
    }

    /**
     * Constructs a new TokenParsingException with the specified detail message and cause.
     *
     * @param message the detail message explaining the parsing failure
     * @param cause   the underlying cause of the failure
     */
    public TokenParsingException(String message, Throwable cause) {
        super(message, cause);
    }
}
