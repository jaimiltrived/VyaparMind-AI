package com.example.VyaparMind.Repository;

import com.example.VyaparMind.Entity.Customer;
import com.example.VyaparMind.Entity.PartyStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {

    Optional<Customer> findByIdAndBusinessId(Long id, Long businessId);

    @Query("""
            SELECT c FROM Customer c
            WHERE c.businessId = :businessId
              AND (:status IS NULL OR c.status = :status)
              AND (
                    :q IS NULL
                    OR LOWER(c.name) LIKE LOWER(CONCAT('%', :q, '%'))
                    OR LOWER(COALESCE(c.phone, '')) LIKE LOWER(CONCAT('%', :q, '%'))
                    OR LOWER(COALESCE(c.email, '')) LIKE LOWER(CONCAT('%', :q, '%'))
                    OR LOWER(COALESCE(c.gstin, '')) LIKE LOWER(CONCAT('%', :q, '%'))
                  )
            """)
    Page<Customer> search(
            @Param("businessId") Long businessId,
            @Param("status") PartyStatus status,
            @Param("q") String q,
            Pageable pageable
    );
}
