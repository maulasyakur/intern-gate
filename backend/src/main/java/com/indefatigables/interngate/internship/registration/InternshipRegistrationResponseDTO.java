package com.indefatigables.interngate.internship.registration;

import java.time.LocalDate;
import java.time.LocalDateTime;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class InternshipRegistrationResponseDTO {

    private Long id;
    private String companyName;
    private String companyAddress;
    private String supervisorEmail;
    private LocalDate startDate;
    private LocalDate endDate;
    private InternshipRegistrationStatus status;
    private String coordinatorFeedback;
    private String supervisorFeedback;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}