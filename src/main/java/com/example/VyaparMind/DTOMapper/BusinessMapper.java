package com.example.VyaparMind.DTOMapper;

import com.example.VyaparMind.DTO.BusinessDetailResponse;
import com.example.VyaparMind.DTO.BusinessMemberResponse;
import com.example.VyaparMind.DTO.BusinessSummaryResponse;
import com.example.VyaparMind.DTO.CreateBusinessResponse;
import com.example.VyaparMind.DTO.InviteMemberResponse;
import com.example.VyaparMind.Entity.Business;
import com.example.VyaparMind.Entity.BusinessMembership;
import com.example.VyaparMind.Entity.Invitation;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface BusinessMapper {

    @Mapping(target = "id", source = "business.id")
    @Mapping(target = "name", source = "business.name")
    @Mapping(target = "role", source = "membership.role")
    @Mapping(target = "status", source = "business.status")
    @Mapping(target = "createdAt", source = "business.createdAt")
    CreateBusinessResponse toCreateBusinessResponse(Business business, BusinessMembership membership);

    @Mapping(target = "id", source = "business.id")
    @Mapping(target = "name", source = "business.name")
    @Mapping(target = "role", source = "role")
    @Mapping(target = "status", source = "business.status")
    BusinessSummaryResponse toBusinessSummaryResponse(BusinessMembership membership);

    BusinessDetailResponse toBusinessDetailResponse(Business business);

    @Mapping(target = "userId", source = "user.id")
    @Mapping(target = "name", source = "user.name")
    BusinessMemberResponse toBusinessMemberResponse(BusinessMembership membership);

    @Mapping(target = "invitationId", source = "id")
    InviteMemberResponse toInviteMemberResponse(Invitation invitation);
}
