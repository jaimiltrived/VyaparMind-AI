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
import com.example.VyaparMind.Entity.Role;

import java.util.List;

public interface BusinessService {

    CreateBusinessResponse createBusiness(Long userId, CreateBusinessRequest request);

    List<BusinessSummaryResponse> listMyBusinesses(Long userId);

    BusinessDetailResponse getBusiness(Long businessId);

    BusinessDetailResponse updateBusiness(Long businessId, UpdateBusinessRequest request);

    List<BusinessMemberResponse> listMembers(Long businessId);

    InviteMemberResponse inviteMember(Long businessId, Long actorUserId, Role actorRole, InviteMemberRequest request);

    AcceptInvitationResponse acceptInvitation(Long userId, AcceptInvitationRequest request);

    BusinessMemberResponse updateMemberRole(Long businessId, Long memberId, Role actorRole, UpdateMemberRoleRequest request);

    void removeMember(Long businessId, Long memberId, Role actorRole);
}
