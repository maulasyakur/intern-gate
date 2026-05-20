package com.indefatigables.interngate.faq;

import java.time.LocalDateTime;

public record AnnouncementResponseDTO(
        Long id,
        String title,
        String body,
        LocalDateTime publishedAt,
        LocalDateTime expiresAt
) {
}
