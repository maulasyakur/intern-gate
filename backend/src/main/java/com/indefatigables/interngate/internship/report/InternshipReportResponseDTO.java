package com.indefatigables.interngate.internship.report;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
public class InternshipReportResponseDTO {

    private Long id;
    private Long registrationId;
    private String companyName;
    private String originalFileName;
    private String status;
    private LocalDateTime submittedAt;
}