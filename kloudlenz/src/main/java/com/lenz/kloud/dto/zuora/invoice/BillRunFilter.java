package com.lenz.kloud.dto.zuora.invoice;

import lombok.Data;

@Data
public class BillRunFilter {

    private String accountId;
    private String filterType;
    private String subscriptionId;
}