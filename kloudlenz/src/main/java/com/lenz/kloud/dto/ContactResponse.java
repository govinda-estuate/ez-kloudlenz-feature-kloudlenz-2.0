package com.lenz.kloud.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for Contact Form Response
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ContactResponse {

    private String status;

    private String message;

    private String aiResponse;

    private String contactId;

    private Boolean emailSent;

    private String queryType;

    /**
     * Convenience constructor for error/simple responses
     */
    public ContactResponse(String status, String message) {
        this.status = status;
        this.message = message;
    }
}
