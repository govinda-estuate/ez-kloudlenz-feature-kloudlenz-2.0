package com.lenz.kloud.dto.zuora.error;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO representing a reason for an error or status in Zuora responses.
 */
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ApiReasons {
    /**
     * Error or status code.
     */

    private Integer code;
    /**
     * Message describing the reason.
     */
    private String message;
}