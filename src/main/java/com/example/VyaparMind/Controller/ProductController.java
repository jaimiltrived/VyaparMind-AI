package com.example.VyaparMind.Controller;

import com.example.VyaparMind.DTO.APIResponse;
import com.example.VyaparMind.DTO.CreateProductRequest;
import com.example.VyaparMind.DTO.PageResponse;
import com.example.VyaparMind.DTO.ProductResponse;
import com.example.VyaparMind.DTO.UpdateProductRequest;
import com.example.VyaparMind.Entity.PartyStatus;
import com.example.VyaparMind.Service.ProductService;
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
@RequestMapping("/api/v1/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @PostMapping
    @PreAuthorize("hasAuthority('PRODUCTS_WRITE')")
    public ResponseEntity<APIResponse<ProductResponse>> createProduct(
            @Valid @RequestBody CreateProductRequest request
    ) {
        ProductResponse response = productService.createProduct(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success(response, HttpStatus.CREATED.value(), "Product created successfully"));
    }

    @GetMapping
    @PreAuthorize("hasAuthority('PRODUCTS_READ')")
    public ResponseEntity<APIResponse<PageResponse<ProductResponse>>> listProducts(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) PartyStatus status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdAt,desc") String sort
    ) {
        PageResponse<ProductResponse> response = productService.listProducts(q, status, page, size, sort);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Products fetched successfully")
        );
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('PRODUCTS_READ')")
    public ResponseEntity<APIResponse<ProductResponse>> getProduct(@PathVariable Long id) {
        ProductResponse response = productService.getProduct(id);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Product fetched successfully")
        );
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('PRODUCTS_WRITE')")
    public ResponseEntity<APIResponse<ProductResponse>> updateProduct(
            @PathVariable Long id,
            @Valid @RequestBody UpdateProductRequest request
    ) {
        ProductResponse response = productService.updateProduct(id, request);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Product updated successfully")
        );
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('PRODUCTS_ARCHIVE')")
    public ResponseEntity<APIResponse<Void>> archiveProduct(@PathVariable Long id) {
        productService.archiveProduct(id);
        return ResponseEntity.ok(
                APIResponse.success(null, HttpStatus.OK.value(), "Product archived successfully")
        );
    }
}
