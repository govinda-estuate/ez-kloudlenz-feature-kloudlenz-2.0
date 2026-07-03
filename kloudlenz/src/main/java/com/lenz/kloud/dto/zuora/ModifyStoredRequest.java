package com.lenz.kloud.dto.zuora;

import lombok.Data;

import java.util.Map;

@Data
public class ModifyStoredRequest {

    private Long id;

    private String reason;

    private String status;
}
