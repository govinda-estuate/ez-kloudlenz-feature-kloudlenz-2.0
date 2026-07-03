package com.lenz.kloud.dto.zuora.invoice;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class InvoiceFile {

    @JsonProperty("id")
    private String id;

    @JsonProperty("versionNumber")
    private Long versionNumber;

    @JsonProperty("pdfFileUrl")
    private String pdfFileUrl;
}
