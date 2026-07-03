package com.lenz.kloud.dto.zuora.account.details;


import com.fasterxml.jackson.annotation.JsonProperty;
import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.Data;
import lombok.EqualsAndHashCode;

import java.io.Serial;
import java.io.Serializable;

@Data
@EqualsAndHashCode(callSuper = true)
public class AccountDetailsResponse extends ApiError implements Serializable {

    /**
     * Serial version UID for ensuring serialization compatibility.
     */
    @Serial
    private static final long serialVersionUID = 1L;

    @JsonProperty("billingAndPayment")
    private BillingAndPayment billingAndPayment;

    @JsonProperty("soldToContact")
    private Contact soldToContact;

    @JsonProperty("billToContact")
    private Contact billToContact;

    @JsonProperty("basicInfo")
    private BasicInfo basicInfo;

    @JsonProperty("taxInfo")
    private TaxInfo taxInfo;

    @JsonProperty("metrics")
    private Metrics metrics;

    @JsonProperty("einvoiceProfile")
    private Object einvoiceProfile;

}
