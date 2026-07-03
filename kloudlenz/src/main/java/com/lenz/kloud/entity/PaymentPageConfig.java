package com.lenz.kloud.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "payment_page_config")
public class PaymentPageConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "admin_id")
    private Long adminId;

    @Column(name = "platform", nullable = false)
    private String platform; // e.g. Zuora, Maxio

    @Column(name = "type", nullable = false)
    private String type; // e.g. CreditCard, ACH

    @Column(name = "page_id", nullable = false)
    private String pageId;
}
