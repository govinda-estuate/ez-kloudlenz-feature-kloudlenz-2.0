package com.lenz.kloud.dto.maxio.refund;

import lombok.Data;

@Data
public class LineItem {

    private String uid;
    private String title;
    private String description;
    private String kind;
    private String quantity;
    private String unitPrice;
    private String subtotalAmount;
    private String discountAmount;
    private String taxAmount;
    private String totalAmount;
    private Boolean tieredUnitPrice;
    private String periodRangeStart;
    private String periodRangeEnd;

    private Long productId;
    private Integer productVersion;
    private Long productPricePointId;
    private Long componentId;
    private Long pricePointId;
    private Long billingScheduleItemId;
    private Boolean customItem;
}
