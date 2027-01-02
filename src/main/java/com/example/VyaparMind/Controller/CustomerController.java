package com.example.VyaparMind.Controller;

import com.example.VyaparMind.DTO.APIResponse;
import com.example.VyaparMind.DTO.CreateCustomerRequest;
import com.example.VyaparMind.DTO.CustomerDetailResponse;
import com.example.VyaparMind.DTO.CustomerResponse;
import com.example.VyaparMind.DTO.PageResponse;
import com.example.VyaparMind.DTO.UpdateCustomerRequest;
import com.example.VyaparMind.Entity.PartyStatus;
import com.example.VyaparMind.Service.CustomerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @PostMapping
    @PreAuthorize("hasAuthority('CUSTOMERS_WRITE')")
    public ResponseEntity<APIResponse<CustomerResponse>> createCustomer(
            @Valid @RequestBody CreateCustomerRequest request
    ) {
        CustomerResponse response = customerService.createCustomer(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success(response, HttpStatus.CREATED.value(), "Customer created successfully"));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('CUSTOMERS_READ')")
    public ResponseEntity<APIResponse<PageResponse<CustomerResponse>>> listCustomers(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) PartyStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt,desc") String sort
    ) {
        PageResponse<CustomerResponse> response = customerService.listCustomers(q, status, page, size, sort);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Customers fetched successfully")
        );
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('CUSTOMERS_READ')")
    public ResponseEntity<APIResponse<CustomerDetailResponse>> getCustomer(@PathVariable Long id) {
        CustomerDetailResponse response = customerService.getCustomer(id);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Customer fetched successfully")
        );
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('CUSTOMERS_WRITE')")
    public ResponseEntity<APIResponse<CustomerResponse>> updateCustomer(
            @PathVariable Long id,
            @Valid @RequestBody UpdateCustomerRequest request
    ) {
        CustomerResponse response = customerService.updateCustomer(id, request);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Customer updated successfully")
        );
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('CUSTOMERS_ARCHIVE')")
    public ResponseEntity<APIResponse<Void>> archiveCustomer(@PathVariable Long id) {
        customerService.archiveCustomer(id);
        return ResponseEntity.ok(
                APIResponse.success(null, HttpStatus.OK.value(), "Customer archived successfully")
        );
    }
}
