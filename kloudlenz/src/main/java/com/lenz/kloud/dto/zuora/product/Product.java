package com.lenz.kloud.dto.zuora.product;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;
import java.util.List;

@Data
public class Product {

    @JsonProperty("id")
    private String id;

    @JsonProperty("sku")
    private String sku;

    @JsonProperty("name")
    private String name;

    @JsonProperty("description")
    private String description;

    @JsonProperty("category")
    private String category;

    @JsonProperty("effectiveStartDate")
    private String effectiveStartDate;

    @JsonProperty("effectiveEndDate")
    private String effectiveEndDate;

    @JsonProperty("productNumber")
    private String productNumber;

    @JsonProperty("allowFeatureChanges")
    private Boolean allowFeatureChanges;

    @JsonProperty("ProductHirachryLevel__c")
    private String ProductHirachryLevel__c;

    @JsonProperty("DeferredRevenueAccountingCode__c")
    private String DeferredRevenueAccountingCode__c;

    @JsonProperty("RecognizedRevenueAccountingCode__c")
    private String RecognizedRevenueAccountingCode__c;

    @JsonProperty("AcquisitionChannel__c")
    private String AcquisitionChannel__c;

    @JsonProperty("Status__c")
    private String Status__c;

    @JsonProperty("productRatePlans")
    private List<ProductRatePlan> productRatePlans;

    @JsonProperty("productFeatures")
    private List<Object> productFeatures;

    @JsonProperty("isSubscribed")
    private Boolean isSubscribed;

    @JsonProperty("subscribedCount")
    private Integer subscribedCount;
}
