package com.lenz.kloud.dto.maxio.subscription;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
@JsonInclude(JsonInclude.Include.NON_NULL)
public class MaxioCreditCardAttributes {
    @JsonProperty("full_number")
    private String fullNumber;
    
    @JsonProperty("expiration_month")
    private String expirationMonth;
    
    @JsonProperty("expiration_year")
    private String expirationYear;
    
    private String cvv;
    
    @JsonProperty("billing_address")
    private String billingAddress;
    
    @JsonProperty("billing_city")
    private String billingCity;
    
    @JsonProperty("billing_state")
    private String billingState;
    
    @JsonProperty("billing_zip")
    private String billingZip;
    
    @JsonProperty("billing_country")
    private String billingCountry;
}
