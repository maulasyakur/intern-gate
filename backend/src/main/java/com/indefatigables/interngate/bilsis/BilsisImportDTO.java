package com.indefatigables.interngate.bilsis;

import com.indefatigables.interngate.internship.registration.InternshipType;

import java.time.Instant;
import java.util.List;

public class BilsisImportDTO {

    public record Summary(
        Long id,
        String label,
        InternshipType courseType,
        boolean active,
        int matchedCount,
        int unmatchedCount,
        Instant importedAt,
        String importedByEmail
    ) {}

    public record PendingRegistrationRow(
        int rowNumber,
        String studentNumber,
        String email,
        String reason
    ) {}

    public record ImportResult(
        Long importId,
        String label,
        InternshipType courseType,
        int totalRows,
        int rosterEntries,
        int studentsUpdated,
        int pendingRegistrationCount,
        int advisorsCreated,
        List<PendingRegistrationRow> pendingRegistrationRows
    ) {}
}
