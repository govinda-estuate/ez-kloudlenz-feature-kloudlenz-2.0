package com.lenz.kloud.dto.zuora.invoice;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serial;
import java.io.Serializable;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@EqualsAndHashCode(callSuper = true)
@Data
public class BillRunResponse extends ApiError implements Serializable {

    /**
     * Serial version UID for ensuring serialization compatibility.
     */
    @Serial
    private static final long serialVersionUID = 1L;
    private String id;
    private boolean autoEmail;
    private boolean autoPost;
    private boolean autoRenewal;

    private Integer billCycleDay;
    private String billRunNumber;
    private String name;

    private LocalDate invoiceDate;
    private boolean noEmailForZeroAmountInvoice;
    private String status;

    private LocalDate targetDate;
    private Integer targetDateOffset;
    private Integer invoiceDateOffset;
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime scheduledExecutionTime;

    private String createdById;
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime createdDate;
    private String updatedById;
    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime updatedDate;

    private Object batches;

    private List<String> chargeTypeToExclude;
    private List<BillRunFilterResponse> billRunFilters;

    private Object schedule;

    private Integer invoiceDateMonthOffset;
    private Integer invoiceDateDayOfMonth;
    private Integer targetDateMonthOffset;
    private Integer targetDateDayOfMonth;

    private boolean includeSubscriptions;
    private boolean includeOrderLineItems;
    private boolean success;

}
