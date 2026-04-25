package com.indefatigables.interngate.internship.registration;

import java.util.List;

import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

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
    @GetMapping("/pending")
    @PreAuthorize("hasRole('COORDINATOR')")
    public List<InternshipRegistrationResponseDTO> getPending() {
        // Blueprint Fix: Your Service should now return DTOs, not Entities
        return internshipRegistrationService.getPendingRegistrations();
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('COORDINATOR')")
    public void approve(@PathVariable Long id) {
        internshipRegistrationService.approve(id);
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('COORDINATOR')")
    public void reject(@PathVariable Long id, @Valid @RequestBody ReviewRequest request) {
        internshipRegistrationService.reject(id, request.feedback());
    }

    @PutMapping("/{id}/revision")
    @PreAuthorize("hasRole('COORDINATOR')")
    public void revision(@PathVariable Long id, @Valid @RequestBody ReviewRequest request) {
        internshipRegistrationService.requestRevision(id, request.feedback());
    }

    @PostMapping(value = "/{id}/commitment-document", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    public void uploadCommitmentDocument(
            @AuthenticationPrincipal String email,
            @PathVariable Long id,
            @RequestParam("commitmentDocument") MultipartFile commitmentDocument
    ) {
        internshipRegistrationService.uploadCommitmentDocument(email, id, commitmentDocument);
    }

    @PutMapping(value = "/{id}/resubmit-commitment", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    public void resubmitCommitmentDocument(
            @AuthenticationPrincipal String email,
            @PathVariable Long id,
            @RequestParam("commitmentDocument") MultipartFile commitmentDocument
    ) {
        internshipRegistrationService.resubmitCommitmentDocument(email, id, commitmentDocument);
    }
}