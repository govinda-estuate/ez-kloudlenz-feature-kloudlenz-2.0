package com.lenz.kloud.dto.maxio.account;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MaxioAccountDetailsResponse {
    private Customer customer;

    @Data
    @JsonIgnoreProperties(ignoreUnknown = true)
    public static class Customer {
        private String first_name;
        private String last_name;
        private String email;
        private String cc_emails;
        private String organization;
        private String reference;
        private Long id;
        private String created_at;
        private String updated_at;
        private String address;
        private String address_2;
        private String address_3;
        private String city;
        private String state;
        private String state_name;
        private String zip;
        private String country;
        private String country_name;
        private String phone;
        private Boolean verified;
        private String portal_customer_created_at;
        private String portal_invite_last_sent_at;
        private String portal_invite_last_accepted_at;
        private Boolean tax_exempt;
        private String tax_exempt_reason;
        private String vat_number;
        private String vat_country;
        private String vat_status;
        private String vat_validated_at;
        private Long parent_id;
        private String salesforce_id;
        private Long default_auto_renewal_profile_id;
        private String business_type;
        private String locale;
    }
}
