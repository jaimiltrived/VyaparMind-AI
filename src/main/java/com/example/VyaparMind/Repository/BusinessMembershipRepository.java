package com.example.VyaparMind.Repository;

import com.example.VyaparMind.Entity.BusinessMembership;
import com.example.VyaparMind.Entity.MembershipStatus;
import com.example.VyaparMind.Entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BusinessMembershipRepository extends JpaRepository<BusinessMembership, Long> {

    Optional<BusinessMembership> findByBusinessIdAndUserIdAndStatus(
            Long businessId,
            Long userId,
            MembershipStatus status
    );

    Optional<BusinessMembership> findByBusinessIdAndUserId(Long businessId, Long userId);

    List<BusinessMembership> findAllByUserIdAndStatusOrderByIdAsc(Long userId, MembershipStatus status);

    List<BusinessMembership> findAllByBusinessIdAndStatusOrderByIdAsc(Long businessId, MembershipStatus status);

    Optional<BusinessMembership> findByIdAndBusinessIdAndStatus(
            Long id,
            Long businessId,
            MembershipStatus status
    );

    long countByBusinessIdAndRoleAndStatus(Long businessId, Role role, MembershipStatus status);
}
