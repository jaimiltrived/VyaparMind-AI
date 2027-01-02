package com.example.VyaparMind.Service;

import com.example.VyaparMind.DTO.AcceptInvitationRequest;
import com.example.VyaparMind.DTO.AcceptInvitationResponse;
import com.example.VyaparMind.DTO.BusinessDetailResponse;
import com.example.VyaparMind.DTO.BusinessMemberResponse;
import com.example.VyaparMind.DTO.BusinessSummaryResponse;
import com.example.VyaparMind.DTO.CreateBusinessRequest;
import com.example.VyaparMind.DTO.CreateBusinessResponse;
import com.example.VyaparMind.DTO.InviteMemberRequest;
import com.example.VyaparMind.DTO.InviteMemberResponse;
import com.example.VyaparMind.DTO.UpdateBusinessRequest;
import com.example.VyaparMind.DTO.UpdateMemberRoleRequest;
import com.example.VyaparMind.DTOMapper.BusinessMapper;
import com.example.VyaparMind.Entity.Business;
import com.example.VyaparMind.Entity.BusinessMembership;
import com.example.VyaparMind.Entity.BusinessStatus;
import com.example.VyaparMind.Entity.Invitation;
import com.example.VyaparMind.Entity.MembershipStatus;
import com.example.VyaparMind.Entity.Role;
import com.example.VyaparMind.Entity.User;
import com.example.VyaparMind.GlobalExceptionHandler.BusinessLogicException;
import com.example.VyaparMind.GlobalExceptionHandler.ErrorCode;
import com.example.VyaparMind.GlobalExceptionHandler.ResourceNotFoundException;
import com.example.VyaparMind.Repository.BusinessMembershipRepository;
import com.example.VyaparMind.Repository.BusinessRepository;
import com.example.VyaparMind.Repository.InvitationRepository;
import com.example.VyaparMind.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;

@Slf4j
@Service
@RequiredArgsConstructor
public class BusinessServiceImpl implements BusinessService {

    private static final String DEFAULT_COUNTRY = "IN";
    private static final String DEFAULT_CURRENCY = "INR";
    private static final int DEFAULT_FY_START_MONTH = 4;

    private final BusinessRepository businessRepository;
    private final BusinessMembershipRepository membershipRepository;
    private final InvitationRepository invitationRepository;
    private final UserRepository userRepository;
    private final TokenService tokenService;
    private final ApplicationEventPublisher eventPublisher;
    private final BusinessMapper businessMapper;

    @Value("${app.invitation.expiry-days:7}")
    private long invitationExpiryDays;

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public CreateBusinessResponse createBusiness(Long userId, CreateBusinessRequest request) {
        User owner = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        Business business = Business.builder()
                .name(request.name().trim())
                .type(request.type().trim().toUpperCase(Locale.ROOT))
                .email(trimToNull(request.email()))
                .phone(trimToNull(request.phone()))
                .address(trimToNull(request.address()))
                .state(trimToNull(request.state()))
                .country(defaultIfBlank(request.country(), DEFAULT_COUNTRY).toUpperCase(Locale.ROOT))
                .currency(defaultIfBlank(request.currency(), DEFAULT_CURRENCY).toUpperCase(Locale.ROOT))
                .gstin(trimToNull(request.gstin()))
                .fyStartMonth(request.fyStartMonth() != null ? request.fyStartMonth() : DEFAULT_FY_START_MONTH)
                .status(BusinessStatus.ACTIVE)
                .build();

        Business savedBusiness = businessRepository.save(business);

        BusinessMembership membership = BusinessMembership.builder()
                .business(savedBusiness)
                .user(owner)
                .role(Role.BUSINESS_OWNER)
                .status(MembershipStatus.ACTIVE)
                .build();

        BusinessMembership savedMembership = membershipRepository.save(membership);
        log.info("Created businessId={} by userId={}", savedBusiness.getId(), userId);

        return businessMapper.toCreateBusinessResponse(savedBusiness, savedMembership);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BusinessSummaryResponse> listMyBusinesses(Long userId) {
        return membershipRepository.findAllByUserIdAndStatusOrderByIdAsc(userId, MembershipStatus.ACTIVE)
                .stream()
                .map(businessMapper::toBusinessSummaryResponse)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public BusinessDetailResponse getBusiness(Long businessId) {
        Business business = findBusinessOrThrow(businessId);
        return businessMapper.toBusinessDetailResponse(business);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public BusinessDetailResponse updateBusiness(Long businessId, UpdateBusinessRequest request) {
        Business business = findBusinessOrThrow(businessId);
        if (!business.getVersion().equals(request.version())) {
            throw new BusinessLogicException(
                    ErrorCode.STALE_VERSION,
                    "Business was modified by another request"
            );
        }

        business.setName(request.name().trim());
        business.setType(request.type().trim().toUpperCase(Locale.ROOT));
        business.setEmail(trimToNull(request.email()));
        business.setPhone(trimToNull(request.phone()));
        business.setAddress(trimToNull(request.address()));
        business.setState(trimToNull(request.state()));
        business.setCountry(defaultIfBlank(request.country(), DEFAULT_COUNTRY).toUpperCase(Locale.ROOT));
        business.setCurrency(defaultIfBlank(request.currency(), DEFAULT_CURRENCY).toUpperCase(Locale.ROOT));
        business.setGstin(trimToNull(request.gstin()));
        business.setFyStartMonth(request.fyStartMonth() != null ? request.fyStartMonth() : DEFAULT_FY_START_MONTH);

        Business updated = businessRepository.saveAndFlush(business);
        log.info("Updated businessId={} version={}", updated.getId(), updated.getVersion());

        return businessMapper.toBusinessDetailResponse(updated);
    }

    @Override
    @Transactional(readOnly = true)
    public List<BusinessMemberResponse> listMembers(Long businessId) {
        findBusinessOrThrow(businessId);
        return membershipRepository.findAllByBusinessIdAndStatusOrderByIdAsc(businessId, MembershipStatus.ACTIVE)
                .stream()
                .map(businessMapper::toBusinessMemberResponse)
                .toList();
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public InviteMemberResponse inviteMember(
            Long businessId,
            Long actorUserId,
            Role actorRole,
            InviteMemberRequest request
    ) {
        if (request.role() == Role.BUSINESS_OWNER && actorRole != Role.BUSINESS_OWNER) {
            throw new BusinessLogicException(
                    ErrorCode.FORBIDDEN,
                    "Only a business owner can invite another owner"
            );
        }

        Business business = findBusinessOrThrow(businessId);
        String normalizedEmail = request.email().trim().toLowerCase(Locale.ROOT);
        Instant now = Instant.now();

        userRepository.findByEmailIgnoreCase(normalizedEmail).ifPresent(existingUser -> {
            if (membershipRepository
                    .findByBusinessIdAndUserIdAndStatus(businessId, existingUser.getId(), MembershipStatus.ACTIVE)
                    .isPresent()) {
                throw new BusinessLogicException(
                        ErrorCode.DUPLICATE,
                        "User is already an active member of this business"
                );
            }
        });

        if (invitationRepository.existsByBusinessIdAndEmailIgnoreCaseAndAcceptedAtIsNullAndExpiresAtAfter(
                businessId, normalizedEmail, now)) {
            throw new BusinessLogicException(
                    ErrorCode.DUPLICATE,
                    "An active invitation already exists for this email"
            );
        }

        String rawToken = tokenService.generateRawToken();
        Invitation invitation = Invitation.builder()
                .business(business)
                .email(normalizedEmail)
                .role(request.role())
                .tokenHash(tokenService.hashToken(rawToken))
                .expiresAt(now.plus(invitationExpiryDays, ChronoUnit.DAYS))
                .invitedByUserId(actorUserId)
                .build();

        Invitation saved = invitationRepository.save(invitation);
        eventPublisher.publishEvent(new EmailEvents.BusinessInvitationEmailEvent(
                normalizedEmail,
                business.getName(),
                request.role().name(),
                rawToken,
                invitationExpiryDays
        ));

        log.info("Created invitationId={} for businessId={} role={}", saved.getId(), businessId, request.role());
        return businessMapper.toInviteMemberResponse(saved);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public AcceptInvitationResponse acceptInvitation(Long userId, AcceptInvitationRequest request) {
        Instant now = Instant.now();
        String tokenHash = tokenService.hashToken(request.token().trim());

        Invitation invitation = invitationRepository.findByTokenHash(tokenHash)
                .orElseThrow(() -> new BusinessLogicException(ErrorCode.INVALID_TOKEN, "Invalid invitation token"));

        if (invitation.isAccepted()) {
            throw new BusinessLogicException(ErrorCode.INVALID_TOKEN, "Invitation has already been accepted");
        }
        if (invitation.isExpired(now)) {
            throw new BusinessLogicException(ErrorCode.INVALID_TOKEN, "Invitation has expired");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        if (!user.getEmail().equalsIgnoreCase(invitation.getEmail())) {
            throw new BusinessLogicException(
                    ErrorCode.FORBIDDEN,
                    "This invitation was issued for a different email address"
            );
        }

        Business business = invitation.getBusiness();
        BusinessMembership membership = membershipRepository
                .findByBusinessIdAndUserId(business.getId(), userId)
                .map(existing -> {
                    if (existing.getStatus() == MembershipStatus.ACTIVE) {
                        throw new BusinessLogicException(
                                ErrorCode.DUPLICATE,
                                "You are already an active member of this business"
                        );
                    }
                    existing.setStatus(MembershipStatus.ACTIVE);
                    existing.setRole(invitation.getRole());
                    return existing;
                })
                .orElseGet(() -> BusinessMembership.builder()
                        .business(business)
                        .user(user)
                        .role(invitation.getRole())
                        .status(MembershipStatus.ACTIVE)
                        .build());

        membershipRepository.save(membership);

        invitation.setAcceptedAt(now);
        invitationRepository.save(invitation);

        log.info("Accepted invitationId={} by userId={} for businessId={}",
                invitation.getId(), userId, business.getId());

        return new AcceptInvitationResponse(business.getId(), membership.getRole());
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public BusinessMemberResponse updateMemberRole(
            Long businessId,
            Long memberId,
            Role actorRole,
            UpdateMemberRoleRequest request
    ) {
        BusinessMembership target = membershipRepository
                .findByIdAndBusinessIdAndStatus(memberId, businessId, MembershipStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Member", "id", memberId));

        if (actorRole != Role.BUSINESS_OWNER) {
            if (target.getRole() == Role.BUSINESS_OWNER || request.role() == Role.BUSINESS_OWNER) {
                throw new BusinessLogicException(
                        ErrorCode.FORBIDDEN,
                        "Only a business owner can manage owner roles"
                );
            }
        }

        if (target.getRole() == Role.BUSINESS_OWNER && request.role() != Role.BUSINESS_OWNER) {
            ensureNotLastOwner(businessId);
        }

        target.setRole(request.role());
        BusinessMembership updated = membershipRepository.save(target);

        log.info("Updated memberId={} role={} in businessId={}", memberId, request.role(), businessId);
        return businessMapper.toBusinessMemberResponse(updated);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public void removeMember(Long businessId, Long memberId, Role actorRole) {
        BusinessMembership target = membershipRepository
                .findByIdAndBusinessIdAndStatus(memberId, businessId, MembershipStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Member", "id", memberId));

        if (actorRole != Role.BUSINESS_OWNER && target.getRole() == Role.BUSINESS_OWNER) {
            throw new BusinessLogicException(
                    ErrorCode.FORBIDDEN,
                    "Only a business owner can remove an owner"
            );
        }

        if (target.getRole() == Role.BUSINESS_OWNER) {
            ensureNotLastOwner(businessId);
        }

        target.setStatus(MembershipStatus.REMOVED);
        membershipRepository.save(target);
        log.info("Removed memberId={} from businessId={}", memberId, businessId);
    }

    private void ensureNotLastOwner(Long businessId) {
        long activeOwners = membershipRepository.countByBusinessIdAndRoleAndStatus(
                businessId,
                Role.BUSINESS_OWNER,
                MembershipStatus.ACTIVE
        );
        if (activeOwners <= 1) {
            throw new BusinessLogicException(
                    ErrorCode.INVALID_STATE,
                    "A business must always keep at least one active owner"
            );
        }
    }

    private Business findBusinessOrThrow(Long businessId) {
        return businessRepository.findById(businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Business", "id", businessId));
    }

    private String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private String defaultIfBlank(String value, String fallback) {
        if (value == null || value.isBlank()) {
            return fallback;
        }
        return value.trim();
    }
}
