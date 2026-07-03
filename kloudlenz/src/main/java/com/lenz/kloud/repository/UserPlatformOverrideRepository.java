package com.lenz.kloud.repository;

import com.lenz.kloud.entity.UserPlatformOverride;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserPlatformOverrideRepository extends JpaRepository<UserPlatformOverride, Long> {

    Optional<UserPlatformOverride> findByUserEmail(String userEmail);

    List<UserPlatformOverride> findByAdminId(Long adminId);

    boolean existsByUserEmail(String userEmail);
}
