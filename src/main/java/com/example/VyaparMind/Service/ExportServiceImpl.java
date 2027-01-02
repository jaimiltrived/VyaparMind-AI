package com.example.VyaparMind.Service;

import com.example.VyaparMind.Entity.Customer;
import com.example.VyaparMind.Entity.ExportType;
import com.example.VyaparMind.Entity.Product;
import com.example.VyaparMind.Entity.Supplier;
import com.example.VyaparMind.GlobalExceptionHandler.BusinessLogicException;
import com.example.VyaparMind.GlobalExceptionHandler.ErrorCode;
import com.example.VyaparMind.Repository.CustomerRepository;
import com.example.VyaparMind.Repository.ProductRepository;
import com.example.VyaparMind.Repository.SupplierRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVPrinter;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.BufferedWriter;
import java.io.IOException;
import java.io.OutputStream;
import java.io.OutputStreamWriter;
import java.nio.charset.StandardCharsets;

@Slf4j
@Service
@RequiredArgsConstructor
public class ExportServiceImpl implements ExportService {

    private static final int EXPORT_CHUNK_SIZE = 500;

    private final CustomerRepository customerRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;

    @Override
    public ExportType validateExportRequest(String rawType, String format) {
        if (format == null || !"csv".equalsIgnoreCase(format.trim())) {
            throw new BusinessLogicException(ErrorCode.VALIDATION_ERROR, "Only csv format is supported");
        }
        try {
            return ExportType.fromPath(rawType);
        } catch (IllegalArgumentException ex) {
            throw new BusinessLogicException(ErrorCode.VALIDATION_ERROR, "Unsupported export type: " + rawType);
        }
    }

    @Override
    @Transactional(readOnly = true)
    public void writeCsv(ExportType type, Long businessId, OutputStream outputStream) {
        BufferedWriter writer = new BufferedWriter(new OutputStreamWriter(outputStream, StandardCharsets.UTF_8));
        try (CSVPrinter printer = new CSVPrinter(writer, CSVFormat.DEFAULT)) {
            switch (type) {
                case CUSTOMERS -> writeCustomers(printer, businessId);
                case SUPPLIERS -> writeSuppliers(printer, businessId);
                case PRODUCTS -> writeProducts(printer, businessId);
                case INVOICES -> printer.printRecord("id", "type", "number", "partyId", "invoiceDate", "dueDate", "total", "status");
                case PAYMENTS -> printer.printRecord("id", "direction", "partyId", "amount", "paidOn", "method", "txnRef", "status");
                case EXPENSES -> printer.printRecord("id", "categoryId", "description", "amount", "expenseDate", "method", "status");
                case RECEIVABLES -> printer.printRecord("partyId", "partyName", "outstanding", "overdue");
                case PAYABLES -> printer.printRecord("partyId", "partyName", "outstanding", "overdue");
            }
            printer.flush();
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to stream CSV export", ex);
        }

        log.info("Streamed {} CSV export for businessId={}", type, businessId);
    }

    private void writeCustomers(CSVPrinter printer, Long businessId) throws IOException {
        printer.printRecord("id", "name", "email", "phone", "address", "city", "state", "gstin", "customerType", "creditDays", "status", "createdAt");
        int page = 0;
        Page<Customer> slice;
        do {
            slice = customerRepository.search(
                    businessId,
                    null,
                    null,
                    PageRequest.of(page++, EXPORT_CHUNK_SIZE, Sort.by(Sort.Direction.ASC, "id"))
            );
            for (Customer c : slice.getContent()) {
                printer.printRecord(
                        c.getId(),
                        sanitizeCsvCell(c.getName()),
                        sanitizeCsvCell(c.getEmail()),
                        sanitizeCsvCell(c.getPhone()),
                        sanitizeCsvCell(c.getAddress()),
                        sanitizeCsvCell(c.getCity()),
                        sanitizeCsvCell(c.getState()),
                        sanitizeCsvCell(c.getGstin()),
                        sanitizeCsvCell(c.getCustomerType()),
                        c.getCreditDays(),
                        c.getStatus(),
                        c.getCreatedAt()
                );
            }
        } while (slice.hasNext());
    }

    private void writeSuppliers(CSVPrinter printer, Long businessId) throws IOException {
        printer.printRecord("id", "name", "email", "phone", "address", "city", "state", "gstin", "category", "creditDays", "status", "createdAt");
        int page = 0;
        Page<Supplier> slice;
        do {
            slice = supplierRepository.search(
                    businessId,
                    null,
                    null,
                    PageRequest.of(page++, EXPORT_CHUNK_SIZE, Sort.by(Sort.Direction.ASC, "id"))
            );
            for (Supplier s : slice.getContent()) {
                printer.printRecord(
                        s.getId(),
                        sanitizeCsvCell(s.getName()),
                        sanitizeCsvCell(s.getEmail()),
                        sanitizeCsvCell(s.getPhone()),
                        sanitizeCsvCell(s.getAddress()),
                        sanitizeCsvCell(s.getCity()),
                        sanitizeCsvCell(s.getState()),
                        sanitizeCsvCell(s.getGstin()),
                        sanitizeCsvCell(s.getCategory()),
                        s.getCreditDays(),
                        s.getStatus(),
                        s.getCreatedAt()
                );
            }
        } while (slice.hasNext());
    }

    private void writeProducts(CSVPrinter printer, Long businessId) throws IOException {
        printer.printRecord("id", "name", "sku", "category", "unit", "salePrice", "purchasePrice", "taxRate", "status");
        int page = 0;
        Page<Product> slice;
        do {
            slice = productRepository.search(
                    businessId,
                    null,
                    null,
                    PageRequest.of(page++, EXPORT_CHUNK_SIZE, Sort.by(Sort.Direction.ASC, "id"))
            );
            for (Product p : slice.getContent()) {
                printer.printRecord(
                        p.getId(),
                        sanitizeCsvCell(p.getName()),
                        sanitizeCsvCell(p.getSku()),
                        sanitizeCsvCell(p.getCategory()),
                        sanitizeCsvCell(p.getUnit()),
                        p.getSalePrice(),
                        p.getPurchasePrice(),
                        p.getTaxRate(),
                        p.getStatus()
                );
            }
        } while (slice.hasNext());
    }

    private String sanitizeCsvCell(String value) {
        if (value == null || value.isEmpty()) {
            return value;
        }
        char first = value.charAt(0);
        if (first == '=' || first == '+' || first == '-' || first == '@' || first == '\t' || first == '\r') {
            return "'" + value;
        }
        return value;
    }
}
