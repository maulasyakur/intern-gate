package com.indefatigables.interngate.faq;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public record FaqEntryRequestDTO(
        @NotBlank String question,
        @NotBlank String answer,
        @Positive Integer displayOrder
) {
}
