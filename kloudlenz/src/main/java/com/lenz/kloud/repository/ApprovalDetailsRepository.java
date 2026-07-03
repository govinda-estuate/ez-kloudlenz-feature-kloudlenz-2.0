package com.lenz.kloud.repository;

import com.lenz.kloud.entity.SubscriptionDetails;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApprovalDetailsRepository
                extends JpaRepository<SubscriptionDetails, Long> {
        List<SubscriptionDetails> findByReferenceNumberOrderByIdDesc(String referenceNumber);

        @Query("SELECT s FROM SubscriptionDetails s WHERE s.referenceNumber = :referenceNumber AND s.type = :type ORDER BY s.createdOn DESC")
        List<SubscriptionDetails> findAllByReferenceNumberAndTypeOrderByCreatedOnDesc(
                        @Param("referenceNumber") String referenceNumber,
                        @Param("type") String type);
}
