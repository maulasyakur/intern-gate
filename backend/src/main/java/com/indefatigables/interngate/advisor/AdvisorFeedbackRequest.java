package com.indefatigables.interngate.advisor;

import jakarta.validation.constraints.NotBlank;

public record AdvisorFeedbackRequest(@NotBlank String feedback) {
}
