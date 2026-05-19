package com.indefatigables.interngate.admin;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RuleConfigRequest {
    @NotNull(message = "Minimum internship duration is required")
    @Min(value = 1, message = "Duration must be at least 1 day")
    @Max(value = 365, message = "Duration cannot exceed 365 days")
    private Integer minInternshipDurationDays;

    @NotNull(message = "Semester gap requirement setting is required")
    private boolean requireSemesterGap;

    @NotNull(message = "Report deadline is required")
    @Min(value = 1, message = "Deadline must be at least 1 day")
    @Max(value = 180, message = "Deadline cannot exceed 180 days")
    private Integer reportDeadlineDays;

    @NotNull(message = "Evaluation deadline is required")
    @Min(value = 1, message = "Deadline must be at least 1 day")
    @Max(value = 90, message = "Deadline cannot exceed 90 days")
    private Integer evaluationDeadlineDays;
}
