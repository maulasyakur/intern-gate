package com.indefatigables.interngate.user;

import jakarta.validation.constraints.NotBlank;

public record UpdateUserProfileRequestDTO(
    @NotBlank String firstName,
    @NotBlank String lastName
) {
}