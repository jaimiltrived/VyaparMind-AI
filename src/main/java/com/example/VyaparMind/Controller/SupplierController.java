package com.example.VyaparMind.Controller;

import com.example.VyaparMind.DTO.APIResponse;
import com.example.VyaparMind.DTO.CreateSupplierRequest;
import com.example.VyaparMind.DTO.PageResponse;
import com.example.VyaparMind.DTO.SupplierDetailResponse;
import com.example.VyaparMind.DTO.SupplierResponse;
import com.example.VyaparMind.DTO.UpdateSupplierRequest;
import com.example.VyaparMind.Entity.PartyStatus;
import com.example.VyaparMind.Service.SupplierService;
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
@RequestMapping("/api/v1/suppliers")
@RequiredArgsConstructor
public class SupplierController {

    private final SupplierService supplierService;

    @PostMapping
    @PreAuthorize("hasAuthority('SUPPLIERS_WRITE')")
    public ResponseEntity<APIResponse<SupplierResponse>> createSupplier(
            @Valid @RequestBody CreateSupplierRequest request
    ) {
        SupplierResponse response = supplierService.createSupplier(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success(response, HttpStatus.CREATED.value(), "Supplier created successfully"));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('SUPPLIERS_READ')")
    public ResponseEntity<APIResponse<PageResponse<SupplierResponse>>> listSuppliers(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) PartyStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt,desc") String sort
    ) {
        PageResponse<SupplierResponse> response = supplierService.listSuppliers(q, status, page, size, sort);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Suppliers fetched successfully")
        );
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('SUPPLIERS_READ')")
    public ResponseEntity<APIResponse<SupplierDetailResponse>> getSupplier(@PathVariable Long id) {
        SupplierDetailResponse response = supplierService.getSupplier(id);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Supplier fetched successfully")
        );
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('SUPPLIERS_WRITE')")
    public ResponseEntity<APIResponse<SupplierResponse>> updateSupplier(
            @PathVariable Long id,
            @Valid @RequestBody UpdateSupplierRequest request
    ) {
        SupplierResponse response = supplierService.updateSupplier(id, request);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Supplier updated successfully")
        );
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('SUPPLIERS_ARCHIVE')")
    public ResponseEntity<APIResponse<Void>> archiveSupplier(@PathVariable Long id) {
        supplierService.archiveSupplier(id);
        return ResponseEntity.ok(
                APIResponse.success(null, HttpStatus.OK.value(), "Supplier archived successfully")
        );
    }
}
