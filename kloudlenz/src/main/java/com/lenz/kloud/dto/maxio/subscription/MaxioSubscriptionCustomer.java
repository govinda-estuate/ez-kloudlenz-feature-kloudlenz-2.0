package com.lenz.kloud.dto.maxio.subscription;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioSubscriptionCustomer {
    private Long id;
    
    @JsonProperty("first_name")
    private String firstName;
    
    @JsonProperty("last_name")
    private String lastName;
    
    private String organization;
    private String email;
    
    @JsonProperty("created_at")
    private String createdAt;
    
    @JsonProperty("updated_at")
    private String updatedAt;
    
    private String reference;
    private String address;
    
    @JsonProperty("address_2")
    private String address2;
    
    private String city;
    private String state;
    private String zip;
    private String country;
    private String phone;
    
    @JsonProperty("verified")
    private Boolean verified;
    
    @JsonProperty("portal_customer_created_at")
    private String portalCustomerCreatedAt;
    
    @JsonProperty("portal_invite_last_sent_at")
    private String portalInviteLastSentAt;
    
    @JsonProperty("portal_invite_last_accepted_at")
    private String portalInviteLastAcceptedAt;
    
    @JsonProperty("tax_exempt")
    private Boolean taxExempt;
    
    @JsonProperty("vat_number")
    private String vatNumber;
}
