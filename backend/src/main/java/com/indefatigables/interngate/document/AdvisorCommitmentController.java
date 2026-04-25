package com.indefatigables.interngate.document;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/advisor/commitments")
@RequiredArgsConstructor
public class AdvisorCommitmentController {

    private final AdvisorCommitmentService advisorCommitmentService;

    @GetMapping("/pending")
    @PreAuthorize("hasRole('ADVISOR')")
    public List<AdvisorCommitmentResponseDTO> getPending(@AuthenticationPrincipal String email) {
        return advisorCommitmentService.getPendingCommitments(email);
    }

    @GetMapping("/revision")
    @PreAuthorize("hasRole('ADVISOR')")
    public List<AdvisorCommitmentResponseDTO> getRevision(@AuthenticationPrincipal String email) {
        return advisorCommitmentService.getRevisionCommitments(email);
    }

    @GetMapping("/{id}/document")
    @PreAuthorize("hasRole('ADVISOR')")
    public ResponseEntity<Resource> getDocument(
            @AuthenticationPrincipal String email,
            @PathVariable Long id
    ) {
        Resource resource = advisorCommitmentService.getDocument(email, id);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + resource.getFilename() + "\"")
                .contentType(MediaType.APPLICATION_PDF)
                .body(resource);
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasRole('ADVISOR')")
    public void approve(
            @AuthenticationPrincipal String email,
            @PathVariable Long id
    ) {
        advisorCommitmentService.approve(email, id);
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADVISOR')")
    public void reject(
            @AuthenticationPrincipal String email,
            @PathVariable Long id,
            @Valid @RequestBody AdvisorFeedbackRequest request
    ) {
        advisorCommitmentService.reject(email, id, request.feedback());
    }

    @PutMapping("/{id}/revision")
    @PreAuthorize("hasRole('ADVISOR')")
    public void revision(
            @AuthenticationPrincipal String email,
            @PathVariable Long id,
            @Valid @RequestBody AdvisorFeedbackRequest request
    ) {
        advisorCommitmentService.requestRevision(email, id, request.feedback());
    }
}
