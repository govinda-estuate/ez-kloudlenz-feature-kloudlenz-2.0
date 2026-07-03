package com.lenz.kloud.dto.zuora.payment;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class MandateInfo {
    @JsonProperty("mitProfileAction")
    private String mitProfileAction;

    @JsonProperty("mitProfileType")
    private String mitProfileType;

    @JsonProperty("mitConsentAgreementSrc")
    private String mitConsentAgreementSrc;

    @JsonProperty("mitConsentAgreementRef")
    private String mitConsentAgreementRef;

    @JsonProperty("mitTransactionId")
    private String mitTransactionId;

    @JsonProperty("mitProfileAgreedOn")
    private String mitProfileAgreedOn;

    @JsonProperty("mandateStatus")
    private String mandateStatus;

    @JsonProperty("mandateReason")
    private String mandateReason;

    @JsonProperty("mandateId")
    private String mandateId;

    @JsonProperty("mandateReceivedStatus")
    private String mandateReceivedStatus;

    @JsonProperty("existingMandateStatus")
    private String existingMandateStatus;

    @JsonProperty("mandateCreationDate")
    private String mandateCreationDate;

    @JsonProperty("mandateUpdateDate")
    private String mandateUpdateDate;
}
