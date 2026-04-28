package com.indefatigables.interngate.internship.finalization;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/registrations")
@RequiredArgsConstructor
public class FinalizationController {

    private final FinalizationService finalizationService;

    /**
     * List all registrations in EVALUATION_SUBMITTED status,
     * ready for coordinator review and finalization.
     */
    @GetMapping("/evaluated")
    @PreAuthorize("hasRole('COORDINATOR')")
    public List<FinalizationResponseDTO> getEvaluatedRegistrations() {
        return finalizationService.getEvaluatedRegistrations();
    }

    /**
     * Get a single registration's full details including the linked
     * internship report and supervisor evaluation.
     */
    @GetMapping("/{id}/documents")
    @PreAuthorize("hasRole('COORDINATOR')")
    public FinalizationResponseDTO getRegistrationDocuments(@PathVariable Long id) {
        return finalizationService.getRegistrationDocuments(id);
    }

    /**
     * Finalize the internship as SUCCESSFUL or UNSUCCESSFUL.
     * Feedback is required for unsuccessful outcomes.
     */
    @PutMapping("/{id}/finalize")
    @PreAuthorize("hasRole('COORDINATOR')")
    public void finalizeInternship(
            @PathVariable Long id,
            @Valid @RequestBody FinalizationRequestDTO request
    ) {
        finalizationService.finalizeInternship(id, request);
    }
}
