package com.example.VyaparMind.DTOMapper;

import com.example.VyaparMind.DTO.CustomerDetailResponse;
import com.example.VyaparMind.DTO.CustomerResponse;
import com.example.VyaparMind.DTO.CustomerSummaryStats;
import com.example.VyaparMind.Entity.Customer;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface CustomerMapper {

    CustomerResponse toCustomerResponse(Customer customer);

    @Mapping(target = "summary", source = "summary")
    CustomerDetailResponse toCustomerDetailResponse(Customer customer, CustomerSummaryStats summary);
}
