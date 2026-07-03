package com.lenz.kloud.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "maxio.api")
@Data
public class MaxioConfig {
    private String baseUrl;
    private String key;
    private String password;
    private String customerAccount;
    private String accountDetails;
    private String customerEndpoint;
    private String subscriptionEndpoint;
    private String productsEndpoint;
    private String transactionEndpoint;
    private String invoiceEndpoint;
    private String downloadInvoiceEndpoint;
    private String retrieveInvoice;
    private String createInvoiceEndpoint;
    private String createRefund;
    private String paymentProfileEndpoint;
    private String paymentEndpoint;
    private String createSubscriptionEndpoint;
    private String updateSubscriptionEndpoint;
    private String cancelSubscriptionEndpoint;
    private String basePath;
}
