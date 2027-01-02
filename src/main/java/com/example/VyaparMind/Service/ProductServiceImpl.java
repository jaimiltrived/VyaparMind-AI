package com.example.VyaparMind.Service;

import com.example.VyaparMind.Config.TenantContextHolder;
import com.example.VyaparMind.DTO.CreateProductRequest;
import com.example.VyaparMind.DTO.PageResponse;
import com.example.VyaparMind.DTO.ProductResponse;
import com.example.VyaparMind.DTO.UpdateProductRequest;
import com.example.VyaparMind.DTOMapper.ProductMapper;
import com.example.VyaparMind.Entity.PartyStatus;
import com.example.VyaparMind.Entity.Product;
import com.example.VyaparMind.GlobalExceptionHandler.BusinessLogicException;
import com.example.VyaparMind.GlobalExceptionHandler.ErrorCode;
import com.example.VyaparMind.GlobalExceptionHandler.ResourceNotFoundException;
import com.example.VyaparMind.Repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.math.RoundingMode;
import java.util.List;
import java.util.Set;

import static com.example.VyaparMind.Service.PaginationHelper.trimToNull;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("createdAt", "updatedAt", "name", "sku", "id");

    private final ProductRepository productRepository;
    private final ProductMapper productMapper;

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public ProductResponse createProduct(CreateProductRequest request) {
        Long businessId = TenantContextHolder.get().businessId();
        String sku = trimToNull(request.sku());

        if (sku != null && productRepository.existsByBusinessIdAndSkuIgnoreCase(businessId, sku)) {
            throw new BusinessLogicException(ErrorCode.DUPLICATE, "A product with this SKU already exists");
        }

        Product product = Product.builder()
                .businessId(businessId)
                .name(request.name().trim())
                .sku(sku)
                .category(trimToNull(request.category()))
                .unit(request.unit().trim())
                .salePrice(request.salePrice().setScale(2, RoundingMode.HALF_UP))
                .purchasePrice(request.purchasePrice().setScale(2, RoundingMode.HALF_UP))
                .taxRate(request.taxRate().setScale(2, RoundingMode.HALF_UP))
                .status(PartyStatus.ACTIVE)
                .build();

        Product saved = productRepository.save(product);
        log.info("Created productId={} in businessId={}", saved.getId(), businessId);
        return productMapper.toProductResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> listProducts(
            String q,
            PartyStatus status,
            int page,
            int size,
            String sort
    ) {
        Long businessId = TenantContextHolder.get().businessId();
        Pageable pageable = PaginationHelper.toPageable(page, size, sort, ALLOWED_SORT_FIELDS);

        String normalizedQ = trimToNull(q);
        Page<Product> result = productRepository.search(businessId, status, normalizedQ, pageable);

        List<ProductResponse> items = result.getContent().stream()
                .map(productMapper::toProductResponse)
                .toList();

        return new PageResponse<>(items, result.getNumber(), result.getSize(), result.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponse getProduct(Long productId) {
        Long businessId = TenantContextHolder.get().businessId();
        return productMapper.toProductResponse(findByIdAndBusinessIdOrThrow(productId, businessId));
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public ProductResponse updateProduct(Long productId, UpdateProductRequest request) {
        Long businessId = TenantContextHolder.get().businessId();
        Product product = findByIdAndBusinessIdOrThrow(productId, businessId);

        if (!product.getVersion().equals(request.version())) {
            throw new BusinessLogicException(
                    ErrorCode.STALE_VERSION,
                    "Product was modified by another request"
            );
        }

        String sku = trimToNull(request.sku());
        if (sku != null && productRepository.existsByBusinessIdAndSkuIgnoreCaseAndIdNot(businessId, sku, productId)) {
            throw new BusinessLogicException(ErrorCode.DUPLICATE, "A product with this SKU already exists");
        }

        product.setName(request.name().trim());
        product.setSku(sku);
        product.setCategory(trimToNull(request.category()));
        product.setUnit(request.unit().trim());
        product.setSalePrice(request.salePrice().setScale(2, RoundingMode.HALF_UP));
        product.setPurchasePrice(request.purchasePrice().setScale(2, RoundingMode.HALF_UP));
        product.setTaxRate(request.taxRate().setScale(2, RoundingMode.HALF_UP));

        Product updated = productRepository.saveAndFlush(product);
        log.info("Updated productId={} in businessId={} version={}", updated.getId(), businessId, updated.getVersion());
        return productMapper.toProductResponse(updated);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public void archiveProduct(Long productId) {
        Long businessId = TenantContextHolder.get().businessId();
        Product product = findByIdAndBusinessIdOrThrow(productId, businessId);
        product.setStatus(PartyStatus.ARCHIVED);
        productRepository.save(product);
        log.info("Archived productId={} in businessId={}", productId, businessId);
    }

    private Product findByIdAndBusinessIdOrThrow(Long productId, Long businessId) {
        return productRepository.findByIdAndBusinessId(productId, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Product", "id", productId));
    }
}
