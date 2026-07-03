package com.lenz.kloud.dto.zuora.error;

import lombok.Data;

import java.util.List;

/**
 * DTO representing error details returned from Zuora API.
 */
@Data
public class ApiError {
    /**
     * Indicates if the request was successful.
     */
    private boolean success;

    /**
     * Process ID associated with the error.
     */
    private String processId;

    /**
     * List of reasons for the error.
     */

    private List<ApiReasons> reasons;

    /**
     * Request ID associated with the error.
     */

    private String requestId;
}