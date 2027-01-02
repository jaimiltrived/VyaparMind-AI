package com.example.VyaparMind.Repository;

import com.example.VyaparMind.Entity.ImportJob;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ImportJobRepository extends JpaRepository<ImportJob, Long> {

    Optional<ImportJob> findByIdAndBusinessId(Long id, Long businessId);
}
