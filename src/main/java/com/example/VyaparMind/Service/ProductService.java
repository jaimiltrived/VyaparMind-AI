package com.example.VyaparMind.Service;

import com.example.VyaparMind.DTO.CreateProductRequest;
import com.example.VyaparMind.DTO.PageResponse;
import com.example.VyaparMind.DTO.ProductResponse;
import com.example.VyaparMind.DTO.UpdateProductRequest;
import com.example.VyaparMind.Entity.PartyStatus;

public interface ProductService {

    ProductResponse createProduct(CreateProductRequest request);

    PageResponse<ProductResponse> listProducts(String q, PartyStatus status, int page, int size, String sort);

    ProductResponse getProduct(Long productId);

    ProductResponse updateProduct(Long productId, UpdateProductRequest request);

    void archiveProduct(Long productId);
}
