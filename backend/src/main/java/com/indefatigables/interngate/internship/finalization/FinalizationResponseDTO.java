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
    private String reportFilePath;
    private LocalDateTime reportSubmittedAt;

    // Evaluation summary — Section A (General Behavior)
    private Long evaluationId;
    private int discipline;
    private int workEffort;
    private int relations;
    private String attendanceNote;

    // Section B (Performance)
    private int comprehension;
    private int completionSpeed;
    private int teamWork;
    private int programmingLevel;

    // Section C (Engineering Requirement & Results)
    private boolean engineeringRequirementMet;
    private String supervisorMajor;
    private int finalGrade;
    private boolean isSuccessful;
    private String digitalSignature;
}
