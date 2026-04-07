package com.indefatigables.interngate.internship.registration;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/v1/registrations")
@RequiredArgsConstructor
public class InternshipRegistrationController {

    private final InternshipRegistrationService internshipRegistrationService;

    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public InternshipRegistrationResponseDTO submitRegistration(
            @AuthenticationPrincipal String email,
            @Valid @RequestBody InternshipRegistrationRequestDTO request
    ) {
        return internshipRegistrationService.submitRegistration(email, request);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('STUDENT')")
    public void withdrawRegistration(
            @AuthenticationPrincipal String email,
            @PathVariable Long id
    ) {
        internshipRegistrationService.withdrawRegistration(email, id);
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    public List<InternshipRegistrationResponseDTO> getMyRegistrations(
            @AuthenticationPrincipal String email
    ) {
        return internshipRegistrationService.getMyRegistrations(email);
    }
}