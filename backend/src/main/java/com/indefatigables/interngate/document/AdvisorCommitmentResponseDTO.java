package com.indefatigables.interngate.document;

import com.indefatigables.interngate.internship.registration.InternshipRegistrationStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class AdvisorCommitmentResponseDTO {
    private Long id;
    private String studentFirstName;
    private String studentLastName;
    private String studentEmail;
    private String companyName;
    private String companyAddress;
    private LocalDate startDate;
    private LocalDate endDate;
    private Boolean isMultidisciplinary;
    private String commitmentDocumentPath;
    private InternshipRegistrationStatus status;
    private String advisorFeedback;
    private LocalDateTime createdAt;
}
