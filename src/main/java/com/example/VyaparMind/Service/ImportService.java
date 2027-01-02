package com.example.VyaparMind.Service;

import com.example.VyaparMind.DTO.ImportConfirmRequest;
import com.example.VyaparMind.DTO.ImportConfirmResponse;
import com.example.VyaparMind.DTO.ImportPreviewRequest;
import com.example.VyaparMind.DTO.ImportPreviewResponse;
import com.example.VyaparMind.DTO.ImportUploadResponse;
import com.example.VyaparMind.Entity.ImportType;
import org.springframework.web.multipart.MultipartFile;

public interface ImportService {

    ImportUploadResponse upload(MultipartFile file, ImportType type);

    ImportPreviewResponse preview(Long importId, ImportPreviewRequest request);

    ImportConfirmResponse confirm(Long importId, ImportConfirmRequest request);
}
