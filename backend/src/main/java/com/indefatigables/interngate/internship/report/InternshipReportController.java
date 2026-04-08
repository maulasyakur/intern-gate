package com.indefatigables.interngate.internship.report;

import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/reports")
@RequiredArgsConstructor
public class InternshipReportController {

    private final InternshipReportService internshipReportService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    public InternshipReportResponseDTO uploadReport(
            @AuthenticationPrincipal String email,
            @RequestParam("registrationId") Long registrationId,
            @RequestParam("file") MultipartFile file
    ) {
        return internshipReportService.uploadReport(email, registrationId, file);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public List<InternshipReportResponseDTO> getMyReports(
            @AuthenticationPrincipal String email
    ) {
        return internshipReportService.getMyReports(email);
    }
}