package com.lenz.kloud.dto.zuora.subscription.currentPlan;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.lenz.kloud.dto.zuora.account.details.Contact;
import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serial;
import java.io.Serializable;
import java.math.BigDecimal;
import java.util.List;

@EqualsAndHashCode(callSuper = true)
@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class SubscriptionDetailsResponse extends ApiError implements Serializable {

    @Serial
    private static final long serialVersionUID = 1L;

    @JsonProperty("accountId")
    private String accountId;

    @JsonProperty("accountName")
    private String accountName;

    @JsonProperty("accountNumber")
    private String accountNumber;

    @JsonProperty("accountOwnerDetails")
    private Object accountOwnerDetails;

    @JsonProperty("invoiceOwnerAccountDetails")
    private Object invoiceOwnerAccountDetails;

    @JsonProperty("autoRenew")
    private Boolean autoRenew;

    @JsonProperty("contractEffectiveDate")
    private String contractEffectiveDate;

    @JsonProperty("contractedMrr")
    private BigDecimal contractedMrr;

    @JsonProperty("contractedNetMrr")
    private BigDecimal contractedNetMrr;

    @JsonProperty("asOfDayGrossMrr")
    private BigDecimal asOfDayGrossMrr;

    @JsonProperty("asOfDayNetMrr")
    private BigDecimal asOfDayNetMrr;

    @JsonProperty("netTotalContractedValue")
    private BigDecimal netTotalContractedValue;

    @JsonProperty("totalContractedValue")
    private BigDecimal totalContractedValue;

    @JsonProperty("currency")
    private String currency;

    @JsonProperty("currentTerm")
    private Integer currentTerm;

    @JsonProperty("currentTermPeriodType")
    private String currentTermPeriodType;

    @JsonProperty("customerAcceptanceDate")
    private String customerAcceptanceDate;

    @JsonProperty("id")
    private String id;

    @JsonProperty("initialTerm")
    private Integer initialTerm;

    @JsonProperty("initialTermPeriodType")
    private String initialTermPeriodType;

    @JsonProperty("invoiceGroupNumber")
    private String invoiceGroupNumber;

    @JsonProperty("invoiceOwnerAccountId")
    private String invoiceOwnerAccountId;

    @JsonProperty("invoiceOwnerAccountName")
    private String invoiceOwnerAccountName;

    @JsonProperty("invoiceOwnerAccountNumber")
    private String invoiceOwnerAccountNumber;

    @JsonProperty("invoiceScheduleId")
    private String invoiceScheduleId;

    @JsonProperty("invoiceSeparately")
    private Boolean invoiceSeparately;

    @JsonProperty("invoiceTemplateId")
    private String invoiceTemplateId;

    @JsonProperty("invoiceTemplateName")
    private String invoiceTemplateName;

    @JsonProperty("notes")
    private String notes;

    @JsonProperty("paymentTerm")
    private String paymentTerm;

    @JsonProperty("ratePlans")
    private List<RatePlan> ratePlans;

    @JsonProperty("renewalSetting")
    private String renewalSetting;

    @JsonProperty("renewalTerm")
    private Integer renewalTerm;

    @JsonProperty("renewalTermPeriodType")
    private String renewalTermPeriodType;

    @JsonProperty("revision")
    private String revision;

    @JsonProperty("sequenceSetId")
    private String sequenceSetId;

    @JsonProperty("sequenceSetName")
    private String sequenceSetName;

    @JsonProperty("serviceActivationDate")
    private String serviceActivationDate;

    @JsonProperty("billToContact")
    private Contact billToContact;

    @JsonProperty("soldToContact")
    private Contact soldToContact;

    @JsonProperty("status")
    private String status;

    @JsonProperty("subscriptionNumber")
    private String subscriptionNumber;

    @JsonProperty("subscriptionStartDate")
    private String subscriptionStartDate;

    @JsonProperty("termEndDate")
    private String termEndDate;

    @JsonProperty("termStartDate")
    private String termStartDate;

    @JsonProperty("termType")
    private String termType;

    @JsonProperty("version")
    private Integer version;
}
