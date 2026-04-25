package com.indefatigables.interngate.internship.evaluation;

import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class SupervisorEvaluationRequestDTO {
    @NotBlank private String token;
    @NotBlank private String otp;

    @Min(1) @Max(5) private int discipline;
    @Min(1) @Max(5) private int workEffort;
    @Min(1) @Max(5) private int relations;
    private String attendanceNote;

    @Min(1) @Max(5) private int comprehension;
    @Min(1) @Max(5) private int completionSpeed;
    @Min(1) @Max(5) private int teamWork;
    @Min(1) @Max(5) private int programmingLevel;

    @AssertTrue(message = "Supervisor must confirm engineering background")
    private boolean engineeringRequirementMet;
    @NotBlank private String supervisorMajor;

    @Min(0) @Max(100) private int finalGrade;
    private boolean isSuccessful;
    @NotBlank private String digitalSignature;
}