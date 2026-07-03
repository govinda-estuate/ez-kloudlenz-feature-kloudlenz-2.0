package com.lenz.kloud.entity;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.Data;

@Entity
@Data
public class AccountCreation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    private String firstName;

    private String lastName;

    private String userEmail;

    private String userPassword;

    private String accountId;

    private String accountNumber;

    private String platform;

    @Enumerated(EnumType.STRING)
    private AccountRole role;
}
