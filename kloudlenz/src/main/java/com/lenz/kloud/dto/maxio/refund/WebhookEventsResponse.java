package com.lenz.kloud.dto.maxio.refund;

import lombok.Data;

import java.util.List;

@Data
public class WebhookEventsResponse {
    private List<WebhookEvent> events;
    private Integer page;
    private Integer perPage;
    private Integer totalPages;
}
