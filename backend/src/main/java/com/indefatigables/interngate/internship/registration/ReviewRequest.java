package com.indefatigables.interngate.internship.registration;

import jakarta.validation.constraints.NotNull;

public record ReviewRequest(
        @NotNull(message = "Decision is required")
        InternshipRegistrationStatus status,

        String feedback
) {}
