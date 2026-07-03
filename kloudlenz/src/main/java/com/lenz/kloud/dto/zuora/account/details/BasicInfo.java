package com.lenz.kloud.dto.zuora.account.details;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class BasicInfo {

    @JsonProperty("id")
    private String id;

    @JsonProperty("accountNumber")
    private String accountNumber;

    @JsonProperty("name")
    private String name;

    @JsonProperty("status")
    private String status;

    @JsonProperty("batch")
    private String batch;

    @JsonProperty("invoiceTemplateId")
    private String invoiceTemplateId;

    @JsonProperty("creditMemoTemplateId")
    private String creditMemoTemplateId;

    @JsonProperty("debitMemoTemplateId")
    private String debitMemoTemplateId;

    @JsonProperty("communicationProfileId")
    private String communicationProfileId;

    @JsonProperty("summaryStatementTemplateId")
    private String summaryStatementTemplateId;

    @JsonProperty("profileNumber")
    private String profileNumber;

    @JsonProperty("parentId")
    private String parentId;

    @JsonProperty("purchaseOrderNumber")
    private String purchaseOrderNumber;

    @JsonProperty("PromoCode__c")
    private String promoCodeC;

    @JsonProperty("Geo__c")
    private String geoC;

    @JsonProperty("Subsidiary__c")
    private String subsidiaryC;

    @JsonProperty("KYCStatus__c")
    private Boolean kYCStatusC;

    @JsonProperty("ThresholdAmount__c")
    private Double thresholdAmountC;

}

