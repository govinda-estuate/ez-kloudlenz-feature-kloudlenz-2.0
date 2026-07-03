package com.lenz.kloud.dto.maxio.payment;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class InvoiceListResponse {

    @JsonProperty("invoice")
    private Invoice invoice;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Invoice {

        @JsonProperty("uid")
        private String uid;

        @JsonProperty("site_id")
        private Long siteId;

        @JsonProperty("customer_id")
        private Long customerId;

        @JsonProperty("subscription_id")
        private Long subscriptionId;

        @JsonProperty("number")
        private String number;

        @JsonProperty("sequence_number")
        private Integer sequenceNumber;

        @JsonProperty("issue_date")
        private String issueDate;

        @JsonProperty("due_date")
        private String dueDate;

        @JsonProperty("paid_date")
        private String paidDate;

        @JsonProperty("status")
        private String status;

        @JsonProperty("role")
        private String role;

        @JsonProperty("collection_method")
        private String collectionMethod;

        @JsonProperty("currency")
        private String currency;

        @JsonProperty("memo")
        private String memo;

        @JsonProperty("subtotal_amount")
        private String subtotalAmount;

        @JsonProperty("discount_amount")
        private String discountAmount;

        @JsonProperty("tax_amount")
        private String taxAmount;

        @JsonProperty("total_amount")
        private String totalAmount;

        @JsonProperty("credit_amount")
        private String creditAmount;

        @JsonProperty("refund_amount")
        private String refundAmount;

        @JsonProperty("paid_amount")
        private String paidAmount;

        @JsonProperty("due_amount")
        private String dueAmount;

        @JsonProperty("line_items")
        private List<LineItem> lineItems;

        @JsonProperty("custom_fields")
        private List<CustomField> customFields;

        @JsonProperty("public_url")
        private String publicUrl;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class LineItem {
        @JsonProperty("uid")
        private String uid;

        @JsonProperty("title")
        private String title;

        @JsonProperty("description")
        private String description;

        @JsonProperty("quantity")
        private String quantity;

        @JsonProperty("unit_price")
        private String unitPrice;

        @JsonProperty("subtotal_amount")
        private String subtotalAmount;

        @JsonProperty("discount_amount")
        private String discountAmount;

        @JsonProperty("tax_amount")
        private String taxAmount;

        @JsonProperty("total_amount")
        private String totalAmount;

        @JsonProperty("period_range_start")
        private String periodRangeStart;

        @JsonProperty("period_range_end")
        private String periodRangeEnd;

        @JsonProperty("product_id")
        private Long productId;

        @JsonProperty("product_version")
        private Integer productVersion;

        @JsonProperty("component_id")
        private Long componentId;

        @JsonProperty("price_point_id")
        private Long pricePointId;
    }

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class CustomField {
        @JsonProperty("owner_id")
        private Long ownerId;

        @JsonProperty("owner_type")
        private String ownerType;

        @JsonProperty("name")
        private String name;

        @JsonProperty("value")
        private String value;

        @JsonProperty("metadatum_id")
        private Long metadatumId;
    }
}
