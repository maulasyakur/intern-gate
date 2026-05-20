package com.indefatigables.interngate.faq;

import jakarta.validation.constraints.NotBlank;

import java.time.LocalDateTime;

public record AnnouncementRequestDTO(
        @NotBlank String title,
        @NotBlank String body,
        LocalDateTime expiresAt
) {
}
