package com.example.VyaparMind.DTOMapper;

import com.example.VyaparMind.DTO.RegisterResponse;
import com.example.VyaparMind.Entity.User;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface AuthMapper {

    RegisterResponse toRegisterResponse(User user);
}
