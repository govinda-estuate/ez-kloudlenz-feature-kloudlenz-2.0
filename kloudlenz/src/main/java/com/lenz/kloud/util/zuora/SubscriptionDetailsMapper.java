package com.lenz.kloud.util.zuora;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lenz.kloud.dto.zuora.ModifyResponse;
import com.lenz.kloud.entity.SubscriptionDetails;
import org.springframework.stereotype.Component;

@Component
public class SubscriptionDetailsMapper {

    private final ObjectMapper objectMapper = new ObjectMapper();

    public ModifyResponse toResponse(SubscriptionDetails entity) {
        ModifyResponse resp = new ModifyResponse();

        resp.setId(entity.getId());
        resp.setReferenceNumber(entity.getReferenceNumber());
        if (entity.getType().equals("RemoveProduct") || entity.getType().equals("AddProduct")) {
            resp.setType("ChangeProduct");
        } else {
            resp.setType(entity.getType());
        }
        resp.setStatus(entity.getStatus());
        resp.setReason(entity.getReason());
        resp.setUpdatedOn(entity.getUpdatedOn());
        resp.setCreatedOn(entity.getCreatedOn());
        resp.setApprovedOn(entity.getApprovedOn());


        try {
            JsonNode jsonNode = objectMapper.readTree(entity.getRawRequest());
            resp.setRawJson(jsonNode);
        } catch (Exception e) {
            resp.setRawJson(null);
        }

        return resp;
    }

    public ModifyResponse toHistoryResponse(SubscriptionDetails entity) {
        ModifyResponse resp = new ModifyResponse();

        resp.setId(entity.getId());
        resp.setReferenceNumber(entity.getReferenceNumber());
        resp.setType(entity.getType());
        resp.setStatus(entity.getStatus());
        resp.setReason(entity.getReason());
        resp.setRawJson(null);
        resp.setUpdatedOn(entity.getUpdatedOn());
        resp.setCreatedOn(entity.getCreatedOn());
        resp.setApprovedOn(entity.getApprovedOn());
        return resp;
    }
}
