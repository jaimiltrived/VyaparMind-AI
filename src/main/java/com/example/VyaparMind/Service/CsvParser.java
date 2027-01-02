package com.example.VyaparMind.Service;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;

import java.io.IOException;
import java.io.StringReader;
import java.util.ArrayList;
import java.util.List;

public final class CsvParser {

    private CsvParser() {
    }

    public record ParsedCsv(List<String> headers, List<List<String>> rows) {
    }

    public static ParsedCsv parse(String content) {
        if (content == null || content.isBlank()) {
            throw new IllegalArgumentException("CSV file is empty");
        }
        String normalized = content.startsWith("\uFEFF") ? content.substring(1) : content;

        CSVFormat format = CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .setTrim(true)
                .setIgnoreEmptyLines(true)
                .setIgnoreSurroundingSpaces(true)
                .get();

        try (CSVParser parser = format.parse(new StringReader(normalized))) {
            List<String> headers = parser.getHeaderNames();
            if (headers == null || headers.isEmpty() || headers.stream().allMatch(String::isBlank)) {
                throw new IllegalArgumentException("CSV header row is missing");
            }

            List<List<String>> dataRows = new ArrayList<>();
            for (CSVRecord record : parser) {
                List<String> row = new ArrayList<>(headers.size());
                boolean allBlank = true;
                for (int i = 0; i < headers.size(); i++) {
                    String value = i < record.size() ? record.get(i) : "";
                    if (value != null && !value.isBlank()) {
                        allBlank = false;
                    }
                    row.add(value != null ? value : "");
                }
                if (!allBlank) {
                    dataRows.add(row);
                }
            }
            return new ParsedCsv(headers, dataRows);
        } catch (IOException | IllegalStateException ex) {
            throw new IllegalArgumentException("Malformed CSV file: " + ex.getMessage(), ex);
        }
    }
}
