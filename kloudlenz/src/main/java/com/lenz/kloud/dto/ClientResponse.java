package com.lenz.kloud.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.List;
import java.util.Map;

@Data
public class ClientResponse {
    @JsonProperty("availableClients")
    private List<String> availableClients;

    @JsonProperty("accounts")
    private Map<String, Account> accounts;

    @Data
    public static class Account {
        @JsonProperty("accountId")
        private String accountId;
        @JsonProperty("accountNumber")
        private String accountNumber;
    }
}
