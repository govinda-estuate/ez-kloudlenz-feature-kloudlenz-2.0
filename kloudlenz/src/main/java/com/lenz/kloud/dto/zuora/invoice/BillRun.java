package com.lenz.kloud.dto.zuora.invoice;

import lombok.Data;

import java.time.LocalDate;
import java.util.List;

@Data
public class BillRun {

    private boolean autoEmail;
    private boolean autoPost;
    private boolean autoRenewal;
    private List<BillRunFilter> billRunFilters;
    private List<String> chargeTypeToExclude;
    private LocalDate invoiceDate;
    private String name;
    private boolean noEmailForZeroAmountInvoice;
    private LocalDate targetDate;
}