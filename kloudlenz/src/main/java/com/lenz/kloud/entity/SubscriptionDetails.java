package com.lenz.kloud.entity;

import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;

@Entity
@Data
public class SubscriptionDetails {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String referenceNumber;

    private String type;

    @Lob
    @Column(name = "raw_request", columnDefinition = "LONGTEXT")
    private String rawRequest;

    private String status;

    private String reason;

    private LocalDateTime createdOn;

    private LocalDateTime updatedOn;

    private LocalDateTime approvedOn;
}
