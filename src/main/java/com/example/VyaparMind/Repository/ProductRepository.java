package com.example.VyaparMind.Repository;

import com.example.VyaparMind.Entity.PartyStatus;
import com.example.VyaparMind.Entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.Optional;
import java.util.Set;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findByIdAndBusinessId(Long id, Long businessId);

    boolean existsByBusinessIdAndSkuIgnoreCase(Long businessId, String sku);

    boolean existsByBusinessIdAndSkuIgnoreCaseAndIdNot(Long businessId, String sku, Long id);

    @Query("SELECT LOWER(p.sku) FROM Product p WHERE p.businessId = :businessId AND p.sku IS NOT NULL AND LOWER(p.sku) IN :skus")
    Set<String> findExistingLowerSkus(@Param("businessId") Long businessId, @Param("skus") Collection<String> skus);

    @Query("""
            SELECT p FROM Product p
            WHERE p.businessId = :businessId
              AND (:status IS NULL OR p.status = :status)
              AND (
                    :q IS NULL
                    OR LOWER(p.name) LIKE LOWER(CONCAT('%', :q, '%'))
                    OR LOWER(COALESCE(p.sku, '')) LIKE LOWER(CONCAT('%', :q, '%'))
                    OR LOWER(COALESCE(p.category, '')) LIKE LOWER(CONCAT('%', :q, '%'))
                  )
            """)
    Page<Product> search(
            @Param("businessId") Long businessId,
            @Param("status") PartyStatus status,
            @Param("q") String q,
            Pageable pageable
    );
}
