package com.indefatigables.interngate.admin;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RuleConfigResponse {
    private Long id;
    private Integer minInternshipDurationDays;
    private boolean requireSemesterGap;
    private Integer reportDeadlineDays;
    private Integer evaluationDeadlineDays;
    private LocalDateTime lastUpdatedAt;
}
