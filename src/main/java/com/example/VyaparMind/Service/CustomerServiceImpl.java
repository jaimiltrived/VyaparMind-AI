package com.example.VyaparMind.Service;

import com.example.VyaparMind.Config.TenantContextHolder;
import com.example.VyaparMind.DTO.CreateCustomerRequest;
import com.example.VyaparMind.DTO.CustomerDetailResponse;
import com.example.VyaparMind.DTO.CustomerResponse;
import com.example.VyaparMind.DTO.CustomerSummaryStats;
import com.example.VyaparMind.DTO.PageResponse;
import com.example.VyaparMind.DTO.UpdateCustomerRequest;
import com.example.VyaparMind.DTOMapper.CustomerMapper;
import com.example.VyaparMind.Entity.Customer;
import com.example.VyaparMind.Entity.PartyStatus;
import com.example.VyaparMind.GlobalExceptionHandler.BusinessLogicException;
import com.example.VyaparMind.GlobalExceptionHandler.ErrorCode;
import com.example.VyaparMind.GlobalExceptionHandler.ResourceNotFoundException;
import com.example.VyaparMind.Repository.CustomerRepository;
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
public class CustomerServiceImpl implements CustomerService {

    private static final Set<String> ALLOWED_SORT_FIELDS = Set.of("createdAt", "updatedAt", "name", "id");

    private final CustomerRepository customerRepository;
    private final CustomerMapper customerMapper;

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public CustomerResponse createCustomer(CreateCustomerRequest request) {
        Long businessId = TenantContextHolder.get().businessId();

        Customer customer = Customer.builder()
                .businessId(businessId)
                .name(request.name().trim())
                .email(trimToNull(request.email()))
                .phone(trimToNull(request.phone()))
                .address(trimToNull(request.address()))
                .city(trimToNull(request.city()))
                .state(trimToNull(request.state()))
                .gstin(trimToNull(request.gstin()))
                .customerType(trimToNull(request.customerType()))
                .creditDays(request.creditDays() != null ? request.creditDays() : 0)
                .notes(trimToNull(request.notes()))
                .status(PartyStatus.ACTIVE)
                .build();

        Customer saved = customerRepository.save(customer);
        log.info("Created customerId={} in businessId={}", saved.getId(), businessId);
        return customerMapper.toCustomerResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<CustomerResponse> listCustomers(
            String q,
            PartyStatus status,
            int page,
            int size,
            String sort
    ) {
        Long businessId = TenantContextHolder.get().businessId();
        Pageable pageable = PaginationHelper.toPageable(page, size, sort, ALLOWED_SORT_FIELDS);

        String normalizedQ = trimToNull(q);
        Page<Customer> result = customerRepository.search(businessId, status, normalizedQ, pageable);

        List<CustomerResponse> items = result.getContent().stream()
                .map(customerMapper::toCustomerResponse)
                .toList();

        return new PageResponse<>(items, result.getNumber(), result.getSize(), result.getTotalElements());
    }

    @Override
    @Transactional(readOnly = true)
    public CustomerDetailResponse getCustomer(Long customerId) {
        Long businessId = TenantContextHolder.get().businessId();
        Customer customer = findByIdAndBusinessIdOrThrow(customerId, businessId);
        return customerMapper.toCustomerDetailResponse(customer, CustomerSummaryStats.empty());
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public CustomerResponse updateCustomer(Long customerId, UpdateCustomerRequest request) {
        Long businessId = TenantContextHolder.get().businessId();
        Customer customer = findByIdAndBusinessIdOrThrow(customerId, businessId);

        if (!customer.getVersion().equals(request.version())) {
            throw new BusinessLogicException(
                    ErrorCode.STALE_VERSION,
                    "Customer was modified by another request"
            );
        }

        customer.setName(request.name().trim());
        customer.setEmail(trimToNull(request.email()));
        customer.setPhone(trimToNull(request.phone()));
        customer.setAddress(trimToNull(request.address()));
        customer.setCity(trimToNull(request.city()));
        customer.setState(trimToNull(request.state()));
        customer.setGstin(trimToNull(request.gstin()));
        customer.setCustomerType(trimToNull(request.customerType()));
        customer.setCreditDays(request.creditDays() != null ? request.creditDays() : 0);
        customer.setNotes(trimToNull(request.notes()));

        Customer updated = customerRepository.saveAndFlush(customer);
        log.info("Updated customerId={} in businessId={} version={}", updated.getId(), businessId, updated.getVersion());
        return customerMapper.toCustomerResponse(updated);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public void archiveCustomer(Long customerId) {
        Long businessId = TenantContextHolder.get().businessId();
        Customer customer = findByIdAndBusinessIdOrThrow(customerId, businessId);
        customer.setStatus(PartyStatus.ARCHIVED);
        customerRepository.save(customer);
        log.info("Archived customerId={} in businessId={}", customerId, businessId);
    }

    private Customer findByIdAndBusinessIdOrThrow(Long customerId, Long businessId) {
        return customerRepository.findByIdAndBusinessId(customerId, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer", "id", customerId));
    }
}
