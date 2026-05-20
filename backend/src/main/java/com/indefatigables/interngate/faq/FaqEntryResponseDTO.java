package com.indefatigables.interngate.faq;

public record FaqEntryResponseDTO(
        Long id,
        String question,
        String answer,
        Integer displayOrder
) {
}
