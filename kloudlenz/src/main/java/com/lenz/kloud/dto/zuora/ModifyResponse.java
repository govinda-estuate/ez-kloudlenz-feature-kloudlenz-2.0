package com.lenz.kloud.dto.zuora;

import com.fasterxml.jackson.annotation.JsonRawValue;
import com.fasterxml.jackson.databind.JsonNode;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ModifyResponse {

    private Long id;

    private String referenceNumber;

    private String type;

    private String status;

    private String reason;

    @JsonRawValue
    private JsonNode rawJson;

    private LocalDateTime createdOn;

    private LocalDateTime updatedOn;

    private LocalDateTime approvedOn;

}
