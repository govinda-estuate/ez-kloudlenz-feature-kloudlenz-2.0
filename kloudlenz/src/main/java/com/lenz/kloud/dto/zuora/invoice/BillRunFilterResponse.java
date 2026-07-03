package com.lenz.kloud.dto.zuora.invoice;

import lombok.Data;

@Data
public class BillRunFilterResponse {

    private String filterType;
    private String accountId;
    private String subscriptionId;
    private String invoiceScheduleId;
    private String invoiceScheduleItemId;
    private String objectType;
    private String condition;
}
