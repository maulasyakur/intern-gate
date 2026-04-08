package com.indefatigables.interngate.internship.report;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class InternshipReportResponseDTO {

    private Long id;
    private Long registrationId;
    private String companyName;
    private String originalFileName;
    private Long fileSize;
    private String status;
    private LocalDateTime submittedAt;
}