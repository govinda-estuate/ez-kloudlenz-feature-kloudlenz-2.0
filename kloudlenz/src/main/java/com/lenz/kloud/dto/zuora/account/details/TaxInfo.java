package com.lenz.kloud.dto.zuora.account.details;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class TaxInfo {

    @JsonProperty("exemptStatus")
    private String exemptStatus;

    @JsonProperty("exemptIssuingJurisdiction")
    private String exemptIssuingJurisdiction;

    @JsonProperty("exemptExpirationDate")
    private String exemptExpirationDate;

    @JsonProperty("exemptEffectiveDate")
    private String exemptEffectiveDate;

    @JsonProperty("exemptCertificateType")
    private String exemptCertificateType;

    @JsonProperty("exemptCertificateId")
    private String exemptCertificateId;

    @JsonProperty("exemptEntityUseCode")
    private String exemptEntityUseCode;

    @JsonProperty("exemptDescription")
    private String exemptDescription;

    @JsonProperty("VATId")
    private String VATId;

    @JsonProperty("companyCode")
    private String companyCode;
}
