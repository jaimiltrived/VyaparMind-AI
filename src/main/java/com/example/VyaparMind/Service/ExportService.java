package com.example.VyaparMind.Service;

import com.example.VyaparMind.Entity.ExportType;

import java.io.OutputStream;

public interface ExportService {

    ExportType validateExportRequest(String type, String format);

    void writeCsv(ExportType type, Long businessId, OutputStream outputStream);
}
