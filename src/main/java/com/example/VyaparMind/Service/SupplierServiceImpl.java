package com.example.VyaparMind.Service;

import com.example.VyaparMind.Config.TenantContextHolder;
import com.example.VyaparMind.DTO.CreateSupplierRequest;
import com.example.VyaparMind.DTO.PageResponse;
import com.example.VyaparMind.DTO.SupplierDetailResponse;
import com.example.VyaparMind.DTO.SupplierResponse;
import com.example.VyaparMind.DTO.SupplierSummaryStats;
import com.example.VyaparMind.DTO.UpdateSupplierRequest;
import com.example.VyaparMind.DTOMapper.SupplierMapper;
import com.example.VyaparMind.Entity.PartyStatus;
import com.example.VyaparMind.Entity.Supplier;
import com.example.VyaparMind.GlobalExceptionHandler.BusinessLogicException;
import com.example.VyaparMind.GlobalExceptionHandler.ErrorCode;
import com.example.VyaparMind.GlobalExceptionHandler.ResourceNotFoundException;
import com.example.VyaparMind.Repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

import static com.example.VyaparMind.Service.PaginationHelper.trimToNull;

@Slf4j
@Service
@RequiredArgsConstructor
public class SupplierServiceImpl implements SupplierService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("createdAt", "updatedAt", "name", "id");

    private final SupplierRepository supplierRepository;
    private final SupplierMapper supplierMapper;

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public SupplierResponse createSupplier(CreateSupplierRequest request) {
        Long businessId = TenantContextHolder.get().businessId();

        Supplier supplier = Supplier.builder()
                .businessId(businessId)
                .name(request.name().trim())
                .email(trimToNull(request.email()))
                .phone(trimToNull(request.phone()))
                .address(trimToNull(request.address()))
                .city(trimToNull(request.city()))
                .state(trimToNull(request.state()))
                .gstin(trimToNull(request.gstin()))
                .category(trimToNull(request.category()))
                .creditDays(request.creditDays() != null ? request.creditDays() : 0)
                .notes(trimToNull(request.notes()))
                .status(PartyStatus.ACTIVE)
                .build();

        Supplier saved = supplierRepository.save(supplier);
        log.info("Created supplierId={} in businessId={}", saved.getId(), businessId);
        return supplierMapper.toSupplierResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<SupplierResponse> listSuppliers(
            String q,
            PartyStatus status,
            int page,
            int size,
            String sort
    ) {
        Long businessId = TenantContextHolder.get().businessId();
        Pageable pageable = PaginationHelper.toPageable(page, size, sort, ALLOWED_SORT_FIELDS);

        String normalizedQ = trimToNull(q);
        Page<Supplier> result = supplierRepository.search(businessId, status, normalizedQ, pageable);

        List<SupplierResponse> items = result.getContent().stream()
                .map(supplierMapper::toSupplierResponse)
                .toList();

        return new PageResponse<>(items, result.getNumber(), result.getSize(), result.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public SupplierDetailResponse getSupplier(Long supplierId) {
        Long businessId = TenantContextHolder.get().businessId();
        Supplier supplier = findByIdAndBusinessIdOrThrow(supplierId, businessId);
        return supplierMapper.toSupplierDetailResponse(supplier, SupplierSummaryStats.empty());
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public SupplierResponse updateSupplier(Long supplierId, UpdateSupplierRequest request) {
        Long businessId = TenantContextHolder.get().businessId();
        Supplier supplier = findByIdAndBusinessIdOrThrow(supplierId, businessId);

        if (!supplier.getVersion().equals(request.version())) {
            throw new BusinessLogicException(
                    ErrorCode.STALE_VERSION,
                    "Supplier was modified by another request"
            );
        }

        supplier.setName(request.name().trim());
        supplier.setEmail(trimToNull(request.email()));
        supplier.setPhone(trimToNull(request.phone()));
        supplier.setAddress(trimToNull(request.address()));
        supplier.setCity(trimToNull(request.city()));
        supplier.setState(trimToNull(request.state()));
        supplier.setGstin(trimToNull(request.gstin()));
        supplier.setCategory(trimToNull(request.category()));
        supplier.setCreditDays(request.creditDays() != null ? request.creditDays() : 0);
        supplier.setNotes(trimToNull(request.notes()));

        Supplier updated = supplierRepository.saveAndFlush(supplier);
        log.info("Updated supplierId={} in businessId={} version={}", updated.getId(), businessId, updated.getVersion());
        return supplierMapper.toSupplierResponse(updated);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public void archiveSupplier(Long supplierId) {
        Long businessId = TenantContextHolder.get().businessId();
        Supplier supplier = findByIdAndBusinessIdOrThrow(supplierId, businessId);
        supplier.setStatus(PartyStatus.ARCHIVED);
        supplierRepository.save(supplier);
        log.info("Archived supplierId={} in businessId={}", supplierId, businessId);
    }

    private Supplier findByIdAndBusinessIdOrThrow(Long supplierId, Long businessId) {
        return supplierRepository.findByIdAndBusinessId(supplierId, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Supplier", "id", supplierId));
    }
}
