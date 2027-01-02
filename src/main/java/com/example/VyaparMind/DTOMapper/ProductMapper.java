package com.example.VyaparMind.DTOMapper;

import com.example.VyaparMind.DTO.ProductResponse;
import com.example.VyaparMind.Entity.Product;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface ProductMapper {

    ProductResponse toProductResponse(Product product);
}
