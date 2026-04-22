package com.indefatigables.interngate.token;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class SupervisorVerifyRequest {

    @NotBlank
    private String token;

    @NotBlank
    private String otp;
}
