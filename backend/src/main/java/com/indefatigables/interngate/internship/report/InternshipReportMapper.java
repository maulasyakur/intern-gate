package com.indefatigables.interngate.internship.report;

public class InternshipReportMapper {

    private InternshipReportMapper() {}

    public static InternshipReportResponseDTO toResponseDTO(InternshipReport report) {
        return InternshipReportResponseDTO.builder()
                .id(report.getId())
                .registrationId(report.getInternshipRegistration().getId())
                .companyName(report.getInternshipRegistration().getCompanyName())
                .originalFileName(report.getOriginalFileName())
                .status(report.getStatus())
                .submittedAt(report.getSubmittedAt())
                .build();
    }
}