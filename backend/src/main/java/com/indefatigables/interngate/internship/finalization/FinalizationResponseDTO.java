package com.indefatigables.interngate.internship.finalization;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
public class FinalizationResponseDTO {

    // Registration info
    private Long registrationId;
    private String studentFirstName;
    private String studentLastName;
    private String studentEmail;
    private String companyName;
    private String companyAddress;
    private LocalDate startDate;
    private LocalDate endDate;
    private String status;
    private String internshipType;
    private LocalDateTime evaluationSubmittedAt;
    private boolean deadlineWarning;

    // Report info
    private Long reportId;
    private String reportFileName;
    private LocalDateTime reportSubmittedAt;

    // Evaluation summary — Section A (General Behavior)
    private Long evaluationId;
    private Integer discipline;
    private Integer workEffort;
    private Integer relations;
    private String attendanceNote;

    // Section B (Performance)
    private Integer comprehension;
    private Integer completionSpeed;
    private Integer teamWork;
    private Integer programmingLevel;

    // Section C (Engineering Requirement & Results)
    private Boolean engineeringRequirementMet;
    private String supervisorMajor;
    private Integer finalGrade;
    private Boolean isSuccessful;
    private String digitalSignature;
}
