package com.lenz.kloud.dto.zuora.subscription.currentPlan;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

@Data
public class RatePlanCharge {

    @JsonProperty("id")
    private String id;

    @JsonProperty("originalChargeId")
    private String originalChargeId;

    @JsonProperty("productRatePlanChargeId")
    private String productRatePlanChargeId;

    @JsonProperty("productRatePlanChargeNumber")
    private String productRatePlanChargeNumber;

    @JsonProperty("number")
    private String number;

    @JsonProperty("name")
    private String name;

    @JsonProperty("type")
    private String type;          // Recurring / Usage

    @JsonProperty("model")
    private String model;         // FlatFee / Tiered

    @JsonProperty("billingPeriod")
    private String billingPeriod;

    @JsonProperty("price")
    private BigDecimal price;

    @JsonProperty("mrr")
    private BigDecimal mrr;

    @JsonProperty("tcv")
    private BigDecimal tcv;

    @JsonProperty("dmrc")
    private BigDecimal dmrc;

    @JsonProperty("dtcv")
    private BigDecimal dtcv;

    @JsonProperty("effectiveStartDate")
    private String effectiveStartDate;

    @JsonProperty("effectiveEndDate")
    private String effectiveEndDate;

    @JsonProperty("originalListPrice")
    private BigDecimal originalListPrice;

    @JsonProperty("uom")
    private String uom;

    @JsonProperty("version")
    private Integer version;

    @JsonProperty("subscriptionChargeDeliverySchedule")
    private String subscriptionChargeDeliverySchedule;

    @JsonProperty("numberOfDeliveries")
    private Integer numberOfDeliveries;

    @JsonProperty("priceChangeOption")
    private String priceChangeOption;

    @JsonProperty("priceIncreasePercentage")
    private BigDecimal priceIncreasePercentage;

    @JsonProperty("currency")
    private String currency;

    @JsonProperty("chargeModelConfiguration")
    private String chargeModelConfiguration;

    @JsonProperty("inputArgumentId")
    private String inputArgumentId;

    @JsonProperty("includedUnits")
    private BigDecimal includedUnits;

    @JsonProperty("overagePrice")
    private BigDecimal overagePrice;

    @JsonProperty("applyDiscountTo")
    private String applyDiscountTo;

    @JsonProperty("discountLevel")
    private String discountLevel;

    @JsonProperty("discountClass")
    private String discountClass;

    @JsonProperty("applyToBillingPeriodPartially")
    private Boolean applyToBillingPeriodPartially;

    @JsonProperty("billingDay")
    private String billingDay;

    @JsonProperty("listPriceBase")
    private String listPriceBase;

    @JsonProperty("specificListPriceBase")
    private String specificListPriceBase;

    @JsonProperty("specificBillingPeriod")
    private String specificBillingPeriod;

    @JsonProperty("billingTiming")
    private String billingTiming;

    @JsonProperty("ratingGroup")
    private String ratingGroup;

    @JsonProperty("billingPeriodAlignment")
    private String billingPeriodAlignment;

    @JsonProperty("quantity")
    private BigDecimal quantity;

    @JsonProperty("prorationOption")
    private String prorationOption;

    @JsonProperty("isStackedDiscount")
    private Boolean isStackedDiscount;

    @JsonProperty("reflectDiscountInNetAmount")
    private Boolean reflectDiscountInNetAmount;

    @JsonProperty("smoothingModel")
    private String smoothingModel;

    @JsonProperty("numberOfPeriods")
    private Integer numberOfPeriods;

    @JsonProperty("overageCalculationOption")
    private String overageCalculationOption;

    @JsonProperty("overageUnusedUnitsCreditOption")
    private String overageUnusedUnitsCreditOption;

    @JsonProperty("unusedUnitsCreditRates")
    private String unusedUnitsCreditRates;

    @JsonProperty("usageRecordRatingOption")
    private String usageRecordRatingOption;

    @JsonProperty("segment")
    private Integer segment;

    @JsonProperty("processedThroughDate")
    private String processedThroughDate;

    @JsonProperty("chargedThroughDate")
    private String chargedThroughDate;

    @JsonProperty("done")
    private Boolean done;

    @JsonProperty("triggerDate")
    private String triggerDate;

    @JsonProperty("triggerEvent")
    private String triggerEvent;

    @JsonProperty("endDateCondition")
    private String endDateCondition;

    @JsonProperty("upToPeriodsType")
    private String upToPeriodsType;

    @JsonProperty("upToPeriods")
    private Integer upToPeriods;

    @JsonProperty("specificEndDate")
    private String specificEndDate;

    @JsonProperty("originalOrderDate")
    private String originalOrderDate;

    @JsonProperty("amendedByOrderOn")
    private String amendedByOrderOn;

    @JsonProperty("description")
    private String description;

    @JsonProperty("salesPrice")
    private BigDecimal salesPrice;

    @JsonProperty("taxable")
    private Boolean taxable;

    @JsonProperty("taxCode")
    private String taxCode;

    @JsonProperty("taxMode")
    private String taxMode;

    @JsonProperty("tiers")
    private List<Tier> tiers;

    @JsonProperty("discountApplyDetails")
    private List<Object> discountApplyDetails;

    @JsonProperty("pricingSummary")
    private String pricingSummary;

    @JsonProperty("discountAmount")
    private BigDecimal discountAmount;

    @JsonProperty("discountPercentage")
    private BigDecimal discountPercentage;

}
