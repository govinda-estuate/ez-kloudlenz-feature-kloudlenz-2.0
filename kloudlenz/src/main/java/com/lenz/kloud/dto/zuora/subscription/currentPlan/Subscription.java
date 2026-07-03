package com.lenz.kloud.dto.zuora.subscription.currentPlan;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.lenz.kloud.dto.zuora.account.details.Contact;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class Subscription {

    @JsonProperty("id")
    private String id;

    @JsonProperty("accountId")
    private String accountId;

    @JsonProperty("accountNumber")
    private String accountNumber;

    @JsonProperty("accountName")
    private String accountName;

    @JsonProperty("invoiceOwnerAccountId")
    private String invoiceOwnerAccountId;

    @JsonProperty("invoiceOwnerAccountNumber")
    private String invoiceOwnerAccountNumber;

    @JsonProperty("invoiceOwnerAccountName")
    private String invoiceOwnerAccountName;

    @JsonProperty("subscriptionNumber")
    private String subscriptionNumber;

    @JsonProperty("version")
    private Integer version;

    @JsonProperty("revision")
    private String revision;

    @JsonProperty("termType")
    private String termType;

    @JsonProperty("invoiceSeparately")
    private Boolean invoiceSeparately;

    @JsonProperty("contractEffectiveDate")
    private String contractEffectiveDate;

    @JsonProperty("serviceActivationDate")
    private String serviceActivationDate;

    @JsonProperty("customerAcceptanceDate")
    private String customerAcceptanceDate;

    @JsonProperty("subscriptionStartDate")
    private String subscriptionStartDate;

    @JsonProperty("subscriptionEndDate")
    private String subscriptionEndDate;

    @JsonProperty("lastBookingDate")
    private String lastBookingDate;

    @JsonProperty("termStartDate")
    private String termStartDate;

    @JsonProperty("termEndDate")
    private String termEndDate;

    @JsonProperty("initialTerm")
    private Integer initialTerm;

    @JsonProperty("initialTermPeriodType")
    private String initialTermPeriodType;

    @JsonProperty("currentTerm")
    private Integer currentTerm;

    @JsonProperty("currentTermPeriodType")
    private String currentTermPeriodType;

    @JsonProperty("autoRenew")
    private Boolean autoRenew;

    @JsonProperty("renewalSetting")
    private String renewalSetting;

    @JsonProperty("renewalTerm")
    private Integer renewalTerm;

    @JsonProperty("renewalTermPeriodType")
    private String renewalTermPeriodType;

    @JsonProperty("currency")
    private String currency;

    @JsonProperty("contractedMrr")
    private BigDecimal contractedMrr;

    @JsonProperty("contractedNetMrr")
    private BigDecimal contractedNetMrr;

    @JsonProperty("asOfDayGrossMrr")
    private BigDecimal asOfDayGrossMrr;

    @JsonProperty("asOfDayNetMrr")
    private BigDecimal asOfDayNetMrr;

    @JsonProperty("totalContractedValue")
    private BigDecimal totalContractedValue;

    @JsonProperty("netTotalContractedValue")
    private BigDecimal netTotalContractedValue;

    @JsonProperty("notes")
    private String notes;

    @JsonProperty("status")
    private String status;

    // custom Zuora fields mapped to conventional Java names
    @JsonProperty("QuoteNumber__QT")
    private String quoteNumberQT;

    @JsonProperty("QuoteBusinessType__QT")
    private String quoteBusinessTypeQT;

    @JsonProperty("OpportunityName__QT")
    private String opportunityNameQT;

    @JsonProperty("PaymentMethodId__c")
    private String paymentMethodIdC;

    @JsonProperty("Catalog__c")
    private String catalogC;

    @JsonProperty("MinimumCommitmentAmount__c")
    private BigDecimal minimumCommitmentAmountC;

    @JsonProperty("MinimumCommitmentBillingPeriod__c")
    private String minimumCommitmentBillingPeriodC;

    @JsonProperty("PlatformLevel__c")
    private String platformLevelC;

    @JsonProperty("OpportunityCloseDate__QT")
    private String opportunityCloseDateQT;

    @JsonProperty("PaymentGateway__c")
    private String paymentGatewayC;

    @JsonProperty("MinimumCommitmentType__c")
    private String minimumCommitmentTypeC;

    @JsonProperty("PO_Number__c")
    private String poNumberC;

    @JsonProperty("MinimumCommitmentNextTrueUpDate__c")
    private String minimumCommitmentNextTrueUpDateC;

    @JsonProperty("CpqBundleJsonId__QT")
    private String cpqBundleJsonIdQT;

    @JsonProperty("QuoteType__QT")
    private String quoteTypeQT;

    @JsonProperty("billToContact")
    private Contact billToContact;

    @JsonProperty("soldToContact")
    private Contact soldToContact;

    @JsonProperty("shipToContact")
    private Contact shipToContact;

    @JsonProperty("paymentTerm")
    private String paymentTerm;

    @JsonProperty("invoiceTemplateId")
    private String invoiceTemplateId;

    @JsonProperty("invoiceTemplateName")
    private String invoiceTemplateName;

    @JsonProperty("sequenceSetId")
    private String sequenceSetId;

    @JsonProperty("sequenceSetName")
    private String sequenceSetName;

    @JsonProperty("isLatestVersion")
    private Boolean isLatestVersion;

    @JsonProperty("cancelReason")
    private String cancelReason;

    @JsonProperty("ratePlans")
    private List<RatePlan> ratePlans;

    @JsonProperty("orderNumber")
    private String orderNumber;

    @JsonProperty("externallyManagedBy")
    private String externallyManagedBy;

    @JsonProperty("statusHistory")
    private List<StatusHistory> statusHistory;

    @JsonProperty("invoiceGroupNumber")
    private String invoiceGroupNumber;

    @JsonProperty("createTime")
    private String createTime;

    @JsonProperty("updateTime")
    private String updateTime;

    @JsonProperty("scheduledCancelDate")
    private String scheduledCancelDate;

    @JsonProperty("scheduledSuspendDate")
    private String scheduledSuspendDate;

    @JsonProperty("scheduledResumeDate")
    private String scheduledResumeDate;

    @JsonProperty("communicationProfileId")
    private String communicationProfileId;

    /**
     * Raw holder for invoice owner/account owner details returned by Zuora.
     * We keep it as Object to avoid strict coupling; callers can map it to a
     * concrete DTO if needed.
     */
    @JsonProperty("invoiceOwnerAccountDetails")
    private Object invoiceOwnerAccountDetails;

    @JsonProperty("accountOwnerDetails")
    private Object accountOwnerDetails;

}
