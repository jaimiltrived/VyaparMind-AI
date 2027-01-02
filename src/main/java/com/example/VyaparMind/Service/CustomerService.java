package com.example.VyaparMind.Service;

import com.example.VyaparMind.DTO.CreateCustomerRequest;
import com.example.VyaparMind.DTO.CustomerDetailResponse;
import com.example.VyaparMind.DTO.CustomerResponse;
import com.example.VyaparMind.DTO.PageResponse;
import com.example.VyaparMind.DTO.UpdateCustomerRequest;
import com.example.VyaparMind.Entity.PartyStatus;

public interface CustomerService {

    CustomerResponse createCustomer(CreateCustomerRequest request);

    PageResponse<CustomerResponse> listCustomers(String q, PartyStatus status, int page, int size, String sort);

    CustomerDetailResponse getCustomer(Long customerId);

    CustomerResponse updateCustomer(Long customerId, UpdateCustomerRequest request);

    void archiveCustomer(Long customerId);
}
