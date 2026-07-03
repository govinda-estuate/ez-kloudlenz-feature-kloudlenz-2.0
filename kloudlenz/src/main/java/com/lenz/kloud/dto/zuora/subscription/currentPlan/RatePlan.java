package com.lenz.kloud.dto.zuora.subscription.currentPlan;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
public class RatePlan {

    @JsonProperty("id")
    private String id;

    @JsonProperty("productId")
    private String productId;

    @JsonProperty("lastChangeType")
    private String lastChangeType;

    @JsonProperty("productName")
    private String productName;

    @JsonProperty("productSku")
    private String productSku;

    @JsonProperty("productRatePlanId")
    private String productRatePlanId;

    @JsonProperty("productRatePlanNumber")
    private String productRatePlanNumber;

    @JsonProperty("ratePlanName")
    private String ratePlanName;

    @JsonProperty("subscriptionRatePlanNumber")
    private String subscriptionRatePlanNumber;

    @JsonProperty("isFromExternalCatalog")
    private Boolean isFromExternalCatalog;

    @JsonProperty("MinimumCommitmentBillingPeriod__c")
    private String MinimumCommitmentBillingPeriod__c;

    @JsonProperty("MinimumCommitmentType__c")
    private String MinimumCommitmentType__c;

    @JsonProperty("MinimumCommitmentAmount__c")
    private String MinimumCommitmentAmount__c;

    @JsonProperty("MinimumCommitmentNextTrueUpDate__c")
    private String MinimumCommitmentNextTrueUpDate__c;

    @JsonProperty("ratePlanCharges")
    private List<RatePlanCharge> ratePlanCharges;
}
