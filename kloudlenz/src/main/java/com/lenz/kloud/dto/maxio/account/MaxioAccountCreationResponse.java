package com.lenz.kloud.dto.maxio.account;

import com.lenz.kloud.dto.zuora.error.ApiError;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.fasterxml.jackson.annotation.JsonSetter;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioAccountCreationResponse extends ApiError implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @JsonProperty("first_name")
    private String firstName;

    @JsonProperty("last_name")
    private String lastName;

    @JsonProperty("email")
    private String email;

    @JsonProperty("country")
    private String country;

    @JsonProperty("id")
    private String accountId;

    @JsonProperty("state")
    private String state;
}
