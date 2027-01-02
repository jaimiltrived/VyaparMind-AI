package com.example.VyaparMind.Controller;

import com.example.VyaparMind.DTO.APIResponse;
import com.example.VyaparMind.DTO.ImportConfirmRequest;
import com.example.VyaparMind.DTO.ImportConfirmResponse;
import com.example.VyaparMind.DTO.ImportPreviewRequest;
import com.example.VyaparMind.DTO.ImportPreviewResponse;
import com.example.VyaparMind.DTO.ImportUploadResponse;
import com.example.VyaparMind.Entity.ImportType;
import com.example.VyaparMind.Service.ImportService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/v1/imports")
@RequiredArgsConstructor
public class ImportController {

    private final ImportService importService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('IMPORT_DATA')")
    public ResponseEntity<APIResponse<ImportUploadResponse>> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam("type") ImportType type
    ) {
        ImportUploadResponse response = importService.upload(file, type);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success(response, HttpStatus.CREATED.value(), "CSV uploaded successfully"));
    }

    @PostMapping("/{id}/preview")
    @PreAuthorize("hasAuthority('IMPORT_DATA')")
    public ResponseEntity<APIResponse<ImportPreviewResponse>> preview(
            @PathVariable Long id,
            @Valid @RequestBody ImportPreviewRequest request
    ) {
        ImportPreviewResponse response = importService.preview(id, request);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Import preview generated successfully")
        );
    }

    @PostMapping("/{id}/confirm")
    @PreAuthorize("hasAuthority('IMPORT_DATA')")
    public ResponseEntity<APIResponse<ImportConfirmResponse>> confirm(
            @PathVariable Long id,
            @RequestBody ImportConfirmRequest request
    ) {
        ImportConfirmResponse response = importService.confirm(id, request);
        return ResponseEntity.ok(
                APIResponse.success(response, HttpStatus.OK.value(), "Import confirmed successfully")
        );
    }
}
