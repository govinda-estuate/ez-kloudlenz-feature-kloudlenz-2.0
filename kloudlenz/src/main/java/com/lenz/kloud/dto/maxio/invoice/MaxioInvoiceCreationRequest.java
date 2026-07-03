package com.lenz.kloud.dto.maxio.invoice;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class MaxioInvoiceCreationRequest {

    @JsonProperty("line_items")
    private List<MaxioInvoiceLineItem> lineItems;
}
