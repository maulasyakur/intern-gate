package com.indefatigables.interngate.user;

public record UserProfileResponseDTO(
    Long id,
    String firstName,
    String lastName,
    String fullName,
    String email,
    String phoneNumber,
    Role role,
    Integer academicYear,
    Boolean isEligible
) {
}