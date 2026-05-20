package com.indefatigables.interngate.advisor;

import com.indefatigables.interngate.internship.registration.InternshipRegistration;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationRepository;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationService;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationStatus;
import com.indefatigables.interngate.mail.EmailService;
import com.indefatigables.interngate.user.Advisor;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.file.Paths;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdvisorCommitmentService {

    private final InternshipRegistrationRepository registrationRepository;
    private final InternshipRegistrationService registrationService;
    private final EmailService emailService;

    @Transactional(readOnly = true)
    public List<AdvisorCommitmentResponseDTO> getPendingCommitments(String advisorEmail) {
        return registrationRepository
                .findByStatusAndStudentAdvisorEmail(InternshipRegistrationStatus.AWAITING_ADVISOR, advisorEmail)
                .stream()
                .map(this::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AdvisorCommitmentResponseDTO> getRevisionCommitments(String advisorEmail) {
        return registrationRepository
                .findByStatusAndStudentAdvisorEmail(InternshipRegistrationStatus.ADVISOR_REVISION_REQUIRED, advisorEmail)
                .stream()
                .map(this::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public Resource getDocument(String advisorEmail, Long id) {
        InternshipRegistration reg = findAndValidateOwnership(advisorEmail, id);

        if (reg.getCommitmentDocumentPath() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No document uploaded for this registration");
        }

        return new FileSystemResource(Paths.get(reg.getCommitmentDocumentPath()));
    }

    @Transactional
    public void approve(String advisorEmail, Long id) {
        InternshipRegistration reg = findAndValidateOwnership(advisorEmail, id);
        requireStatus(reg, InternshipRegistrationStatus.AWAITING_ADVISOR);

        registrationService.triggerSupervisorFlow(reg);
        emailService.sendAdvisorApprovedToStudent(
                reg.getStudent().getEmail(),
                reg.getStudent().getFirstName(),
                reg.getCompanyName());
    }

    @Transactional
    public void reject(String advisorEmail, Long id, String feedback) {
        if (feedback == null || feedback.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Feedback required");
        }
        InternshipRegistration reg = findAndValidateOwnership(advisorEmail, id);
        requireStatus(reg, InternshipRegistrationStatus.AWAITING_ADVISOR);

        reg.setStatus(InternshipRegistrationStatus.ADVISOR_REJECTED);
        reg.setAdvisorFeedback(feedback);
        registrationRepository.save(reg);

        emailService.sendAdvisorRejectedToStudent(
                reg.getStudent().getEmail(),
                reg.getStudent().getFirstName(),
                feedback);
    }

    @Transactional
    public void requestRevision(String advisorEmail, Long id, String feedback) {
        if (feedback == null || feedback.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Feedback required");
        }
        InternshipRegistration reg = findAndValidateOwnership(advisorEmail, id);
        requireStatus(reg, InternshipRegistrationStatus.AWAITING_ADVISOR);

        reg.setStatus(InternshipRegistrationStatus.ADVISOR_REVISION_REQUIRED);
        reg.setAdvisorFeedback(feedback);
        registrationRepository.save(reg);

        emailService.sendAdvisorRevisionToStudent(
                reg.getStudent().getEmail(),
                reg.getStudent().getFirstName(),
                feedback);
    }

    private InternshipRegistration findAndValidateOwnership(String advisorEmail, Long id) {
        InternshipRegistration reg = registrationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found"));

        Advisor advisor = reg.getStudent().getAdvisor();
        if (advisor == null || !advisor.getEmail().equals(advisorEmail)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "This registration does not belong to your students");
        }

        return reg;
    }

    private void requireStatus(InternshipRegistration reg, InternshipRegistrationStatus expected) {
        if (reg.getStatus() != expected) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Expected status " + expected + " but was " + reg.getStatus());
        }
    }

    private AdvisorCommitmentResponseDTO toDTO(InternshipRegistration reg) {
        return AdvisorCommitmentResponseDTO.builder()
                .id(reg.getId())
                .studentFirstName(reg.getStudent().getFirstName())
                .studentLastName(reg.getStudent().getLastName())
                .studentEmail(reg.getStudent().getEmail())
                .companyName(reg.getCompanyName())
                .companyAddress(reg.getCompanyAddress())
                .startDate(reg.getStartDate())
                .endDate(reg.getEndDate())
                .isMultidisciplinary(reg.getIsMultidisciplinary())
                .commitmentDocumentPath(reg.getCommitmentDocumentPath())
                .status(reg.getStatus())
                .advisorFeedback(reg.getAdvisorFeedback())
                .createdAt(reg.getCreatedAt())
                .build();
    }
}
