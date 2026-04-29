package com.indefatigables.interngate.internship.finalization;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class FinalizationRequestDTO {

    @NotNull(message = "Outcome is required")
    private FinalizationOutcome outcome;

    // Required only when outcome is UNSUCCESSFUL
    private String feedback;

    public enum FinalizationOutcome {
        SUCCESSFUL,
        UNSUCCESSFUL
    }
}
