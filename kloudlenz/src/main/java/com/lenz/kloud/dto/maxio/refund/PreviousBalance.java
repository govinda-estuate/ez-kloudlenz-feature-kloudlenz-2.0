package com.lenz.kloud.dto.maxio.refund;

import lombok.Data;

import java.util.List;

@Data
public class PreviousBalance {
    private String capturedAt;
    private List<Object> invoices;
}
