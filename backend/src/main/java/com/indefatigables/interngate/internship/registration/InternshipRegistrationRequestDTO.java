package com.indefatigables.interngate.internship.registration;

import java.time.LocalDate;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class InternshipRegistrationRequestDTO {

    @NotBlank
    private String companyName;

    @NotBlank
    private String companyAddress;

    @NotBlank
    @Email
    private String supervisorEmail;

    @NotNull
    private LocalDate startDate;

    @NotNull
    private LocalDate endDate;

    private Boolean isMultidisciplinary;
}