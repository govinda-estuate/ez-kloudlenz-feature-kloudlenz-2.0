package com.lenz.kloud.dto.zuora.account.details;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

@Data
public class Contact {

    @JsonProperty("id")
    private String id;

    @JsonProperty("accountId")
    private String accountId;

    @JsonProperty("accountNumber")
    private String accountNumber;

    @JsonProperty("firstName")
    private String firstName;

    @JsonProperty("lastName")
    private String lastName;

    @JsonProperty("country")
    private String country;

    @JsonProperty("state")
    private String state;

    @JsonProperty("city")
    private String city;

    @JsonProperty("zipCode")
    private String zipCode;

    @JsonProperty("address1")
    private String address1;

    @JsonProperty("address2")
    private String address2;

    @JsonProperty("county")
    private String county;

    @JsonProperty("workEmail")
    private String workEmail;

    @JsonProperty("personalEmail")
    private String personalEmail;

    @JsonProperty("mobilePhone")
    private String mobilePhone;

    @JsonProperty("workPhone")
    private String workPhone;

    @JsonProperty("homePhone")
    private String homePhone;

    @JsonProperty("fax")
    private String fax;

    @JsonProperty("otherPhone")
    private String otherPhone;

    @JsonProperty("otherPhoneType")
    private String otherPhoneType;

    @JsonProperty("nickname")
    private String nickname;

    @JsonProperty("contactDescription")
    private String contactDescription;

    @JsonProperty("PlatformCustomer__c")
    private String platformCustomerC;

    @JsonProperty("CustomerType__c")
    private String customerTypeC;

    @JsonProperty("CategoryNumber__c")
    private String categoryNumberC;

}
