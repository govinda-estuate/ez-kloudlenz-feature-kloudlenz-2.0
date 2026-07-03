package com.lenz.kloud.repository;

import com.lenz.kloud.entity.BillingPlatform;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BillingPlatformRepository extends JpaRepository<BillingPlatform, Long> {
    Optional<BillingPlatform> findByName(String name);
}
