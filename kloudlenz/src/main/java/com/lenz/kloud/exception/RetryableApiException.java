package com.lenz.kloud.exception;

import java.io.Serial;

/**
 * Custom exception indicating that an API call is retryable.
 *
 * <p>This exception is used in cases where a transient error occurs and
 * the operation may succeed if retried. It stores an optional response body
 * to provide additional context about the failure.</p>
 */
public class RetryableApiException extends RuntimeException {

    @Serial
    private static final long serialVersionUID = 1L;

    /**
     * Optional response body providing context for the failure
     */
    private final transient Object responseBody;

    /**
     * Constructs a new RetryableApiException with the specified message and response body.
     *
     * @param message      the detail message explaining the reason for the exception
     * @param responseBody the response body associated with the failure, may be null
     */
    public RetryableApiException(String message, Object responseBody) {
        super(message);
        this.responseBody = responseBody;
    }

    /**
     * Returns the optional response body associated with this exception.
     *
     * @return the response body, may be null
     */
    public Object getResponseBody() {
        return responseBody;
    }
}
