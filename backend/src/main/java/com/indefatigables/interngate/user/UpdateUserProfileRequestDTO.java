package com.indefatigables.interngate.user;

import jakarta.validation.constraints.Pattern;

public record UpdateUserProfileRequestDTO(
    @Pattern(
        regexp = "^[0-9+()\\-\\s]*$",
        message = "Phone number can only contain digits, spaces, +, -, and parentheses"
    )
    String phoneNumber
) {
}