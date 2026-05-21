package com.indefatigables.interngate.user;

import java.time.LocalDateTime;

public record UserProfileResponseDTO(
    Long id,
    String firstName,
    String lastName,
    String fullName,
    String email,
    String phoneNumber,
    Role role,
    Integer academicYear,
    Boolean isEligible,
    LocalDateTime createdAt,
    String studentNumber
) {
}