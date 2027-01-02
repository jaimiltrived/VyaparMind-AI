package com.example.VyaparMind.DTOMapper;

import com.example.VyaparMind.DTO.AuthMeResponse;
import com.example.VyaparMind.DTO.AuthUserSummary;
import com.example.VyaparMind.DTO.RegisterResponse;
import com.example.VyaparMind.Entity.User;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface AuthMapper {

    RegisterResponse toRegisterResponse(User user);

    AuthUserSummary toAuthUserSummary(User user);

    @Mapping(target = "businesses", expression = "java(java.util.List.of())")
    AuthMeResponse toAuthMeResponse(User user);
}
