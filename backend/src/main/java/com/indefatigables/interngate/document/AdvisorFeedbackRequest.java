package com.indefatigables.interngate.document;

import jakarta.validation.constraints.NotBlank;

public record AdvisorFeedbackRequest(@NotBlank String feedback) {
}
