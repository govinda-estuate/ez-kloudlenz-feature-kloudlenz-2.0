package com.lenz.kloud.repository;

import com.lenz.kloud.entity.AccountCreation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AccountRepository extends JpaRepository<AccountCreation, Long> {

    Optional<AccountCreation> findFirstByUserEmail(String userEmail);

    List<AccountCreation> findByUserEmail(String userEmail);

    boolean existsByUserEmail(String userEmail);

    Optional<AccountCreation> findByUserEmailAndPlatform(String userEmail, String platform);
}
