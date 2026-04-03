package com.indefatigables.interngate.auth;

public record AuthResponse(
    String token,
    String role,
    boolean mustChangePassword
) {}
