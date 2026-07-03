package com.lenz.kloud.dto.zuora.action;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ZuoraQueryRequest {
    private String queryString;
}
