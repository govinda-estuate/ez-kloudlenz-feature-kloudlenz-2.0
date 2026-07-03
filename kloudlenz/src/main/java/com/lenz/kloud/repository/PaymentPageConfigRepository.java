package com.lenz.kloud.repository;

import com.lenz.kloud.entity.PaymentPageConfig;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PaymentPageConfigRepository extends JpaRepository<PaymentPageConfig, Long> {
    List<PaymentPageConfig> findByPlatform(String platform);
}
