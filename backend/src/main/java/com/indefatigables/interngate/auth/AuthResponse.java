package com.indefatigables.interngate.auth;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Authentication response containing JWT token and user details")
public record AuthResponse(
    @Schema(description = "JWT access token", example = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...")
<<<<<<< Updated upstream
    String token,
=======
    String accessToken,

    @Schema(description = "JWT refresh token", example = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...")
    String refreshToken,

>>>>>>> Stashed changes
    @Schema(description = "User role", example = "STUDENT")
    String role,
    @Schema(description = "Whether the user must change their password", example = "false")
    boolean mustChangePassword
) {}
