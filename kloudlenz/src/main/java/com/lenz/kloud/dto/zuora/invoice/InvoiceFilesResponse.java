package com.lenz.kloud.dto.zuora.invoice;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.Data;

import java.io.Serial;
import java.io.Serializable;
import java.util.List;

@Data
public class InvoiceFilesResponse extends ApiError implements Serializable {

    /**
     * Serial version UID for ensuring serialization compatibility.
     */
    @Serial
    private static final long serialVersionUID = 1L;

    @JsonProperty("invoiceFiles")
    private List<InvoiceFile> invoiceFiles;

    @Data
    public static class InvoiceFile {
        @JsonProperty("id")
        private String id;

        @JsonProperty("versionNumber")
        private long versionNumber;

        @JsonProperty("pdfFileUrl")
        private String pdfFileUrl;
    }
}