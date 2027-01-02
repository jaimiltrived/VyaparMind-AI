package com.example.VyaparMind.DTOMapper;

import com.example.VyaparMind.DTO.SupplierDetailResponse;
import com.example.VyaparMind.DTO.SupplierResponse;
import com.example.VyaparMind.DTO.SupplierSummaryStats;
import com.example.VyaparMind.Entity.Supplier;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface SupplierMapper {

    SupplierResponse toSupplierResponse(Supplier supplier);

    @Mapping(target = "summary", source = "summary")
    SupplierDetailResponse toSupplierDetailResponse(Supplier supplier, SupplierSummaryStats summary);
}
