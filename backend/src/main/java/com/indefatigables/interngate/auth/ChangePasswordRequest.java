package com.indefatigables.interngate.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record ChangePasswordRequest(

    @NotBlank
    String currentPassword,

    @NotBlank
    @Pattern(
        regexp = "^(?=.*[A-Z])(?=.*[0-9]).{8,}$",
        message = "Password must be at least 8 characters and contain at least one uppercase letter and one number"
    )
    String newPassword
) {}
