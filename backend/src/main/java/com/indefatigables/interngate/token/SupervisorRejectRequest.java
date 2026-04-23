package com.indefatigables.interngate.token;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SupervisorRejectRequest {

    @NotBlank
    private String token;

    @NotBlank
    private String otp;

    @NotBlank
    private String feedback;
}
