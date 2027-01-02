package com.example.VyaparMind.Controller;

import com.example.VyaparMind.Config.TenantContextHolder;
import com.example.VyaparMind.Entity.ExportType;
import com.example.VyaparMind.Service.ExportService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.StreamingResponseBody;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@RestController
@RequestMapping("/api/v1/exports")
@RequiredArgsConstructor
public class ExportController {

    private static final MediaType TEXT_CSV_UTF8 = new MediaType("text", "csv", StandardCharsets.UTF_8);

    private final ExportService exportService;

    @GetMapping(value = "/{type}", produces = "text/csv")
    @PreAuthorize("hasAuthority('EXPORT_DATA')")
    public ResponseEntity<StreamingResponseBody> exportData(
            @PathVariable String type,
            @RequestParam(defaultValue = "csv") String format
    ) {
        ExportType exportType = exportService.validateExportRequest(type, format);
        Long businessId = TenantContextHolder.get().businessId();
        String filename = type.trim().toLowerCase(Locale.ROOT) + ".csv";

        StreamingResponseBody body = outputStream -> exportService.writeCsv(exportType, businessId, outputStream);

        return ResponseEntity.ok()
                .contentType(TEXT_CSV_UTF8)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment().filename(filename).build().toString()
                )
                .body(body);
    }
}
