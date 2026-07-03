package com.lenz.kloud.dto.maxio.invoice;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioInvoiceCreationResponse {

    @JsonProperty("invoice")
    private MaxioInvoice invoice;
}
