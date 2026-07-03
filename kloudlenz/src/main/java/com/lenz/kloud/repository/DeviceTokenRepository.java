package com.lenz.kloud.repository;

import com.lenz.kloud.entity.DeviceToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DeviceTokenRepository extends JpaRepository<DeviceToken, DeviceToken.DeviceTokenId> {
    List<DeviceToken> findByUserId(String userId);
}
