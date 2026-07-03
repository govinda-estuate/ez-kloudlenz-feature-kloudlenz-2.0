package com.lenz.kloud.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "zuora")
@Data
public class ZuoraConfig {
    private String baseUrl;
    private String clientId;
    private String clientSecret;
    private String oauthToken;
    private String createAccount;
    private String retrieveAccount;
    private String subscription;
    private String productCatalog;
    private String currentPlan;
    private String subscriptionDetails;
    private String payment;
    private String paymentMethods;
    private String retrievePaymentMethods;
    private String createPayment;
    private String paymentGateways;
    private String invoices;
    private String billRun;
    private String query;
    private String createRefund;
    private String retrieveRefunds;
    private String invoiceFiles;
    private String invoicePdf;
}