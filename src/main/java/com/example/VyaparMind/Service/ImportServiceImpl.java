package com.example.VyaparMind.Service;

import com.example.VyaparMind.Config.TenantContextHolder;
import com.example.VyaparMind.DTO.ImportConfirmRequest;
import com.example.VyaparMind.DTO.ImportConfirmResponse;
import com.example.VyaparMind.DTO.ImportPreviewRequest;
import com.example.VyaparMind.DTO.ImportPreviewResponse;
import com.example.VyaparMind.DTO.ImportRowError;
import com.example.VyaparMind.DTO.ImportUploadResponse;
import com.example.VyaparMind.Entity.Customer;
import com.example.VyaparMind.Entity.ImportJob;
import com.example.VyaparMind.Entity.ImportStatus;
import com.example.VyaparMind.Entity.ImportType;
import com.example.VyaparMind.Entity.PartyStatus;
import com.example.VyaparMind.Entity.Product;
import com.example.VyaparMind.Entity.Supplier;
import com.example.VyaparMind.GlobalExceptionHandler.BusinessLogicException;
import com.example.VyaparMind.GlobalExceptionHandler.ErrorCode;
import com.example.VyaparMind.GlobalExceptionHandler.ResourceNotFoundException;
import com.example.VyaparMind.Repository.CustomerRepository;
import com.example.VyaparMind.Repository.ImportJobRepository;
import com.example.VyaparMind.Repository.ProductRepository;
import com.example.VyaparMind.Repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

import static com.example.VyaparMind.Service.PaginationHelper.trimToNull;

@Slf4j
@Service
@RequiredArgsConstructor
public class ImportServiceImpl implements ImportService {

    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^[+]?[0-9\\s-]{7,15}$");

    private static final Map<String, String> HEADER_ALIASES = Map.ofEntries(
            Map.entry("name", "name"),
            Map.entry("customername", "name"),
            Map.entry("suppliername", "name"),
            Map.entry("productname", "name"),
            Map.entry("email", "email"),
            Map.entry("emailaddress", "email"),
            Map.entry("phone", "phone"),
            Map.entry("mobile", "phone"),
            Map.entry("phonenumber", "phone"),
            Map.entry("mobilenumber", "phone"),
            Map.entry("address", "address"),
            Map.entry("city", "city"),
            Map.entry("state", "state"),
            Map.entry("gstin", "gstin"),
            Map.entry("customertype", "customerType"),
            Map.entry("type", "customerType"),
            Map.entry("category", "category"),
            Map.entry("creditdays", "creditDays"),
            Map.entry("notes", "notes"),
            Map.entry("sku", "sku"),
            Map.entry("unit", "unit"),
            Map.entry("saleprice", "salePrice"),
            Map.entry("purchaseprice", "purchasePrice"),
            Map.entry("taxrate", "taxRate"),
            Map.entry("description", "description"),
            Map.entry("amount", "amount")
    );

    private final ImportJobRepository importJobRepository;
    private final CustomerRepository customerRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final ObjectMapper objectMapper;

    @Value("${app.import.max-rows:10000}")
    private int maxImportRows;

    public record PreviewSnapshot(
            List<Map<String, String>> validRows,
            List<ImportRowError> invalidRows
    ) {
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public ImportUploadResponse upload(MultipartFile file, ImportType type) {
        if (file == null || file.isEmpty()) {
            throw new BusinessLogicException(ErrorCode.VALIDATION_ERROR, "CSV file is required");
        }

        String rawCsv;
        try {
            rawCsv = new String(file.getBytes(), StandardCharsets.UTF_8);
        } catch (IOException ex) {
            throw new BusinessLogicException(ErrorCode.VALIDATION_ERROR, "Unable to read uploaded CSV file");
        }

        CsvParser.ParsedCsv parsed;
        try {
            parsed = CsvParser.parse(rawCsv);
        } catch (IllegalArgumentException ex) {
            throw new BusinessLogicException(ErrorCode.VALIDATION_ERROR, ex.getMessage());
        }

        if (parsed.rows().size() > maxImportRows) {
            throw new BusinessLogicException(
                    ErrorCode.VALIDATION_ERROR,
                    "CSV exceeds maximum allowed rows (" + maxImportRows + ")"
            );
        }

        Long businessId = TenantContextHolder.get().businessId();
        Map<String, String> suggestedMapping = buildSuggestedMapping(parsed.headers());

        ImportJob job = ImportJob.builder()
                .businessId(businessId)
                .type(type)
                .status(ImportStatus.UPLOADED)
                .rawCsv(rawCsv)
                .build();

        ImportJob saved = importJobRepository.save(job);
        log.info("Created importJobId={} type={} in businessId={}", saved.getId(), type, businessId);

        return new ImportUploadResponse(saved.getId(), saved.getStatus(), parsed.headers(), suggestedMapping);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public ImportPreviewResponse preview(Long importId, ImportPreviewRequest request) {
        Long businessId = TenantContextHolder.get().businessId();
        ImportJob job = findByIdAndBusinessIdOrThrow(importId, businessId);

        if (job.getStatus() == ImportStatus.COMPLETED) {
            throw new BusinessLogicException(ErrorCode.INVALID_STATE, "Import job is already completed");
        }

        CsvParser.ParsedCsv parsed = CsvParser.parse(job.getRawCsv());
        Map<String, Integer> headerIndex = new LinkedHashMap<>();
        for (int i = 0; i < parsed.headers().size(); i++) {
            headerIndex.put(parsed.headers().get(i), i);
        }

        List<Map<String, String>> validRows = new ArrayList<>();
        List<ImportRowError> invalidRows = new ArrayList<>();
        Set<String> seenSkus = new HashSet<>();

        List<Map<String, String>> mappedRows = new ArrayList<>(parsed.rows().size());
        Set<String> candidateSkus = new HashSet<>();
        for (List<String> rawRow : parsed.rows()) {
            Map<String, String> mapped = mapRow(rawRow, headerIndex, request.mapping());
            mappedRows.add(mapped);
            if (job.getType() == ImportType.PRODUCT) {
                String sku = trimToNull(mapped.get("sku"));
                if (sku != null) {
                    candidateSkus.add(sku.toLowerCase(Locale.ROOT));
                }
            }
        }

        Set<String> existingSkus = (job.getType() == ImportType.PRODUCT && !candidateSkus.isEmpty())
                ? productRepository.findExistingLowerSkus(businessId, candidateSkus)
                : Set.of();

        for (int i = 0; i < mappedRows.size(); i++) {
            int rowNumber = i + 2;
            Map<String, String> mapped = mappedRows.get(i);
            List<String> errors = validateRow(job.getType(), mapped, seenSkus, existingSkus);

            if (errors.isEmpty()) {
                validRows.add(mapped);
            } else {
                invalidRows.add(new ImportRowError(rowNumber, errors));
            }
        }

        PreviewSnapshot snapshot = new PreviewSnapshot(validRows, invalidRows);
        job.setPreviewJson(objectMapper.writeValueAsString(snapshot));
        job.setStatus(ImportStatus.PREVIEWED);
        importJobRepository.save(job);

        log.info("Previewed importJobId={} validRows={} invalidRows={}", importId, validRows.size(), invalidRows.size());
        return new ImportPreviewResponse(job.getId(), job.getStatus(), validRows.size(), invalidRows);
    }

    @Override
    @Transactional(propagation = Propagation.REQUIRED, isolation = Isolation.READ_COMMITTED)
    public ImportConfirmResponse confirm(Long importId, ImportConfirmRequest request) {
        Long businessId = TenantContextHolder.get().businessId();
        ImportJob job = findByIdAndBusinessIdOrThrow(importId, businessId);

        if (job.getStatus() != ImportStatus.PREVIEWED || job.getPreviewJson() == null) {
            throw new BusinessLogicException(ErrorCode.INVALID_STATE, "Import job must be previewed before confirming");
        }

        PreviewSnapshot snapshot = objectMapper.readValue(job.getPreviewJson(), PreviewSnapshot.class);
        if (!request.skipInvalid() && !snapshot.invalidRows().isEmpty()) {
            throw new BusinessLogicException(
                    ErrorCode.VALIDATION_ERROR,
                    "Cannot confirm import with invalid rows unless skipInvalid is true"
            );
        }

        int imported = persistValidRows(job.getType(), businessId, snapshot.validRows());
        int skipped = snapshot.invalidRows().size();

        job.setStatus(ImportStatus.COMPLETED);
        importJobRepository.save(job);

        log.info("Confirmed importJobId={} imported={} skipped={}", importId, imported, skipped);
        return new ImportConfirmResponse(job.getId(), job.getStatus(), imported, skipped);
    }

    private int persistValidRows(ImportType type, Long businessId, List<Map<String, String>> validRows) {
        return switch (type) {
            case CUSTOMER -> {
                List<Customer> entities = validRows.stream()
                        .map(row -> Customer.builder()
                                .businessId(businessId)
                                .name(row.get("name").trim())
                                .email(trimToNull(row.get("email")))
                                .phone(trimToNull(row.get("phone")))
                                .address(trimToNull(row.get("address")))
                                .city(trimToNull(row.get("city")))
                                .state(trimToNull(row.get("state")))
                                .gstin(trimToNull(row.get("gstin")))
                                .customerType(trimToNull(row.get("customerType")))
                                .creditDays(parseIntOrDefault(row.get("creditDays"), 0))
                                .notes(trimToNull(row.get("notes")))
                                .status(PartyStatus.ACTIVE)
                                .build())
                        .toList();
                customerRepository.saveAll(entities);
                yield entities.size();
            }
            case SUPPLIER -> {
                List<Supplier> entities = validRows.stream()
                        .map(row -> Supplier.builder()
                                .businessId(businessId)
                                .name(row.get("name").trim())
                                .email(trimToNull(row.get("email")))
                                .phone(trimToNull(row.get("phone")))
                                .address(trimToNull(row.get("address")))
                                .city(trimToNull(row.get("city")))
                                .state(trimToNull(row.get("state")))
                                .gstin(trimToNull(row.get("gstin")))
                                .category(trimToNull(row.get("category")))
                                .creditDays(parseIntOrDefault(row.get("creditDays"), 0))
                                .notes(trimToNull(row.get("notes")))
                                .status(PartyStatus.ACTIVE)
                                .build())
                        .toList();
                supplierRepository.saveAll(entities);
                yield entities.size();
            }
            case PRODUCT -> {
                List<Product> entities = validRows.stream()
                        .map(row -> Product.builder()
                                .businessId(businessId)
                                .name(row.get("name").trim())
                                .sku(trimToNull(row.get("sku")))
                                .category(trimToNull(row.get("category")))
                                .unit(row.get("unit").trim())
                                .salePrice(parseDecimalOrZero(row.get("salePrice")))
                                .purchasePrice(parseDecimalOrZero(row.get("purchasePrice")))
                                .taxRate(parseDecimalOrZero(row.get("taxRate")))
                                .status(PartyStatus.ACTIVE)
                                .build())
                        .toList();
                productRepository.saveAll(entities);
                yield entities.size();
            }
            case EXPENSE -> throw new BusinessLogicException(
                    ErrorCode.INVALID_STATE,
                    "Expense import confirmation is not enabled yet"
            );
        };
    }

    private List<String> validateRow(
            ImportType type,
            Map<String, String> row,
            Set<String> seenSkus,
            Set<String> existingSkus
    ) {
        List<String> errors = new ArrayList<>();
        switch (type) {
            case CUSTOMER, SUPPLIER -> {
                if (trimToNull(row.get("name")) == null) {
                    errors.add("name is required");
                }
                String email = trimToNull(row.get("email"));
                if (email != null && !EMAIL_PATTERN.matcher(email).matches()) {
                    errors.add("email is invalid");
                }
                String phone = trimToNull(row.get("phone"));
                if (phone != null && !PHONE_PATTERN.matcher(phone).matches()) {
                    errors.add("phone is invalid");
                }
                String creditDays = trimToNull(row.get("creditDays"));
                if (creditDays != null) {
                    try {
                        if (Integer.parseInt(creditDays) < 0) {
                            errors.add("creditDays must be 0 or greater");
                        }
                    } catch (NumberFormatException ex) {
                        errors.add("creditDays must be a valid integer");
                    }
                }
            }
            case PRODUCT -> {
                if (trimToNull(row.get("name")) == null) {
                    errors.add("name is required");
                }
                if (trimToNull(row.get("unit")) == null) {
                    errors.add("unit is required");
                }
                validateNonNegativeDecimal(row.get("salePrice"), "salePrice", true, errors);
                validateNonNegativeDecimal(row.get("purchasePrice"), "purchasePrice", true, errors);
                validateNonNegativeDecimal(row.get("taxRate"), "taxRate", true, errors);
                String sku = trimToNull(row.get("sku"));
                if (sku != null) {
                    String skuKey = sku.toLowerCase(Locale.ROOT);
                    if (!seenSkus.add(skuKey) || existingSkus.contains(skuKey)) {
                        errors.add("sku is duplicate");
                    }
                }
            }
            case EXPENSE -> {
                if (trimToNull(row.get("description")) == null && trimToNull(row.get("name")) == null) {
                    errors.add("description is required");
                }
                validateNonNegativeDecimal(row.get("amount"), "amount", true, errors);
            }
        }
        return errors;
    }

    private void validateNonNegativeDecimal(String raw, String field, boolean required, List<String> errors) {
        String trimmed = trimToNull(raw);
        if (trimmed == null) {
            if (required) {
                errors.add(field + " is required");
            }
            return;
        }
        try {
            if (new BigDecimal(trimmed).compareTo(BigDecimal.ZERO) < 0) {
                errors.add(field + " must be 0 or greater");
            }
        } catch (NumberFormatException ex) {
            errors.add(field + " must be a valid number");
        }
    }

    private Map<String, String> mapRow(
            List<String> row,
            Map<String, Integer> headerIndex,
            Map<String, String> mapping
    ) {
        Map<String, String> mapped = new LinkedHashMap<>();
        for (Map.Entry<String, String> entry : mapping.entrySet()) {
            Integer idx = headerIndex.get(entry.getKey());
            if (idx != null && idx < row.size()) {
                mapped.put(entry.getValue(), row.get(idx));
            }
        }
        return mapped;
    }

    private Map<String, String> buildSuggestedMapping(List<String> headers) {
        Map<String, String> suggested = new LinkedHashMap<>();
        for (String header : headers) {
            String key = header.toLowerCase(Locale.ROOT).replaceAll("[\\s_-]+", "");
            String target = HEADER_ALIASES.get(key);
            if (target != null) {
                suggested.put(header, target);
            }
        }
        return suggested;
    }

    private int parseIntOrDefault(String raw, int fallback) {
        String trimmed = trimToNull(raw);
        return trimmed == null ? fallback : Integer.parseInt(trimmed);
    }

    private BigDecimal parseDecimalOrZero(String raw) {
        String trimmed = trimToNull(raw);
        return trimmed == null
                ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP)
                : new BigDecimal(trimmed).setScale(2, RoundingMode.HALF_UP);
    }

    private ImportJob findByIdAndBusinessIdOrThrow(Long importId, Long businessId) {
        return importJobRepository.findByIdAndBusinessId(importId, businessId)
                .orElseThrow(() -> new ResourceNotFoundException("ImportJob", "id", importId));
    }
}
