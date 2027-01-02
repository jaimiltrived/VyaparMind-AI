package com.example.VyaparMind.Repository;

import com.example.VyaparMind.Entity.PartyStatus;
import com.example.VyaparMind.Entity.Supplier;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface SupplierRepository extends JpaRepository<Supplier, Long> {

    Optional<Supplier> findByIdAndBusinessId(Long id, Long businessId);

    @Query("""
            SELECT s FROM Supplier s
            WHERE s.businessId = :businessId
              AND (:status IS NULL OR s.status = :status)
              AND (
                    :q IS NULL
                    OR LOWER(s.name) LIKE LOWER(CONCAT('%', :q, '%'))
                    OR LOWER(COALESCE(s.phone, '')) LIKE LOWER(CONCAT('%', :q, '%'))
                    OR LOWER(COALESCE(s.email, '')) LIKE LOWER(CONCAT('%', :q, '%'))
                    OR LOWER(COALESCE(s.gstin, '')) LIKE LOWER(CONCAT('%', :q, '%'))
                  )
            """)
    Page<Supplier> search(
            @Param("businessId") Long businessId,
            @Param("status") PartyStatus status,
            @Param("q") String q,
            Pageable pageable
    );
}
