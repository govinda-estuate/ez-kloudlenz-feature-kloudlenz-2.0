package com.lenz.kloud.dto.zuora.action;

import com.lenz.kloud.dto.zuora.error.ApiError;
import lombok.*;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = false)
public class ZuoraQueryResponse extends ApiError {
    private int size;
    private List<Map<String, Object>> records;
    private boolean done;
}
