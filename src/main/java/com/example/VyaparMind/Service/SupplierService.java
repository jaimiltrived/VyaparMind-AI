package com.example.VyaparMind.Service;

import com.example.VyaparMind.DTO.CreateSupplierRequest;
import com.example.VyaparMind.DTO.PageResponse;
import com.example.VyaparMind.DTO.SupplierDetailResponse;
import com.example.VyaparMind.DTO.SupplierResponse;
import com.example.VyaparMind.DTO.UpdateSupplierRequest;
import com.example.VyaparMind.Entity.PartyStatus;

public interface SupplierService {

    SupplierResponse createSupplier(CreateSupplierRequest request);

    PageResponse<SupplierResponse> listSuppliers(String q, PartyStatus status, int page, int size, String sort);

    SupplierDetailResponse getSupplier(Long supplierId);

    SupplierResponse updateSupplier(Long supplierId, UpdateSupplierRequest request);

    void archiveSupplier(Long supplierId);
}
