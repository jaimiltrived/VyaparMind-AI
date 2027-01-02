package com.example.VyaparMind.Controller;

import com.example.VyaparMind.Config.CustomUserDetails;
import com.example.VyaparMind.Config.TenantContextHolder;
import com.example.VyaparMind.DTO.APIResponse;
import com.example.VyaparMind.DTO.BusinessDetailResponse;
import com.example.VyaparMind.DTO.BusinessMemberResponse;
import com.example.VyaparMind.DTO.BusinessSummaryResponse;
import com.example.VyaparMind.DTO.CreateBusinessRequest;
import com.example.VyaparMind.DTO.CreateBusinessResponse;
import com.example.VyaparMind.DTO.InviteMemberRequest;
import com.example.VyaparMind.DTO.InviteMemberResponse;
import com.example.VyaparMind.DTO.UpdateBusinessRequest;
import com.example.VyaparMind.DTO.UpdateMemberRoleRequest;
import com.example.VyaparMind.Service.BusinessService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/businesses")
@RequiredArgsConstructor
public class BusinessController {

    private final BusinessService businessService;

    @PostMapping
    public ResponseEntity<APIResponse<CreateBusinessResponse>> createBusiness(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody CreateBusinessRequest request
    ) {
        CreateBusinessResponse response = businessService.createBusiness(userDetails.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success(response, HttpStatus.CREATED.value(), "Business created successfully"));
    }

    @GetMapping
    public ResponseEntity<APIResponse<List<BusinessSummaryResponse>>> listMyBusinesses(
            @AuthenticationPrincipal CustomUserDetails userDetails
    ) {
        List<BusinessSummaryResponse> response = businessService.listMyBusinesses(userDetails.getId());
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Businesses fetched successfully")
        );
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('BUSINESS_READ')")
    public ResponseEntity<APIResponse<BusinessDetailResponse>> getBusiness(@PathVariable Long id) {
        BusinessDetailResponse response = businessService.getBusiness(id);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Business fetched successfully")
        );
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('BUSINESS_UPDATE')")
    public ResponseEntity<APIResponse<BusinessDetailResponse>> updateBusiness(
            @PathVariable Long id,
            @Valid @RequestBody UpdateBusinessRequest request
    ) {
        BusinessDetailResponse response = businessService.updateBusiness(id, request);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Business updated successfully")
        );
    }

    @GetMapping("/{id}/members")
    @PreAuthorize("hasAuthority('MEMBERS_READ')")
    public ResponseEntity<APIResponse<List<BusinessMemberResponse>>> listMembers(@PathVariable Long id) {
        List<BusinessMemberResponse> response = businessService.listMembers(id);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Business members fetched successfully")
        );
    }

    @PostMapping("/{id}/members")
    @PreAuthorize("hasAuthority('MEMBERS_MANAGE')")
    public ResponseEntity<APIResponse<InviteMemberResponse>> inviteMember(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody InviteMemberRequest request
    ) {
        InviteMemberResponse response = businessService.inviteMember(
                id,
                userDetails.getId(),
                TenantContextHolder.get().role(),
                request
        );
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success(response, HttpStatus.CREATED.value(), "Invitation sent successfully"));
    }

    @PatchMapping("/{id}/members/{memberId}")
    @PreAuthorize("hasAuthority('MEMBERS_MANAGE')")
    public ResponseEntity<APIResponse<BusinessMemberResponse>> updateMemberRole(
            @PathVariable Long id,
            @PathVariable Long memberId,
            @Valid @RequestBody UpdateMemberRoleRequest request
    ) {
        BusinessMemberResponse response = businessService.updateMemberRole(
                id,
                memberId,
                TenantContextHolder.get().role(),
                request
        );
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Member role updated successfully")
        );
    }

    @DeleteMapping("/{id}/members/{memberId}")
    @PreAuthorize("hasAuthority('MEMBERS_MANAGE')")
    public ResponseEntity<APIResponse<Void>> removeMember(
            @PathVariable Long id,
            @PathVariable Long memberId
    ) {
        businessService.removeMember(id, memberId, TenantContextHolder.get().role());
        return ResponseEntity.ok(
                APIResponse.success(null, HttpStatus.OK.value(), "Member removed successfully")
        );
    }
}
