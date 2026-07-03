package com.lenz.kloud.dto.zuora.subscription.update;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.lenz.kloud.dto.zuora.subscription.create.ProcessingOptions;
import lombok.Data;
import org.springframework.boot.convert.DataSizeUnit;

import java.time.LocalDate;
import java.util.List;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class UpdateOrderRequest {

    private String orderDate;
    private String existingAccountNumber;
    private List<Subscription> subscriptions;
    private ProcessingOptions processingOptions;
}