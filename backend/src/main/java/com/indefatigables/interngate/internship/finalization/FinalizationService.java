package com.indefatigables.interngate.internship.finalization;

import com.indefatigables.interngate.internship.evaluation.SupervisorEvaluation;
import com.indefatigables.interngate.internship.evaluation.SupervisorEvaluationRepository;
import com.indefatigables.interngate.internship.registration.InternshipRegistration;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationRepository;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationStatus;
import com.indefatigables.interngate.internship.report.InternshipReport;
import com.indefatigables.interngate.internship.report.InternshipReportRepository;
import com.indefatigables.interngate.mail.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FinalizationService {

    private final InternshipRegistrationRepository registrationRepository;
    private final InternshipReportRepository reportRepository;
    private final SupervisorEvaluationRepository evaluationRepository;
    private final EmailService emailService;

    /**
     * Lists all registrations in EVALUATION_SUBMITTED status — ready for coordinator review.
     */
    @Transactional(readOnly = true)
    public List<FinalizationResponseDTO> getEvaluatedRegistrations() {
        List<InternshipRegistration> registrations =
                registrationRepository.findByStatus(InternshipRegistrationStatus.EVALUATION_SUBMITTED);

        return registrations.stream()
                .map(this::buildResponseDTO)
                .toList();
    }

    /**
     * Returns a single registration with its linked report and evaluation details.
     * The coordinator uses this to review all documents before finalizing.
     */
    @Transactional(readOnly = true)
    public FinalizationResponseDTO getRegistrationDocuments(Long registrationId) {
        InternshipRegistration reg = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found"));

        if (reg.getStatus() != InternshipRegistrationStatus.EVALUATION_SUBMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Registration is not in EVALUATION_SUBMITTED status");
        }

        return buildResponseDTO(reg);
    }

    /**
     * Finalizes the internship as SUCCESSFUL or UNSUCCESSFUL.
     * Feedback is required for unsuccessful outcomes.
     * Emails the student with the result.
     */
    @Transactional
    public void finalizeInternship(Long registrationId, FinalizationRequestDTO request) {
        InternshipRegistration reg = registrationRepository.findById(registrationId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found"));

        if (reg.getStatus() != InternshipRegistrationStatus.EVALUATION_SUBMITTED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Registration is not in EVALUATION_SUBMITTED status");
        }

        if (request.getOutcome() == FinalizationRequestDTO.FinalizationOutcome.UNSUCCESSFUL) {
            if (request.getFeedback() == null || request.getFeedback().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Feedback is required when marking an internship as unsuccessful");
            }
            reg.setStatus(InternshipRegistrationStatus.FINALIZED_UNSUCCESSFUL);
            reg.setCoordinatorFeedback(request.getFeedback());
        } else {
            reg.setStatus(InternshipRegistrationStatus.FINALIZED_SUCCESSFUL);
            if (request.getFeedback() != null && !request.getFeedback().isBlank()) {
                reg.setCoordinatorFeedback(request.getFeedback());
            }
        }

        registrationRepository.save(reg);
        notifyStudent(reg, request);
    }

    // --- Private helpers ---

    private FinalizationResponseDTO buildResponseDTO(InternshipRegistration reg) {
        InternshipReport report = reportRepository.findByInternshipRegistrationId(reg.getId())
                .orElse(null);

        SupervisorEvaluation eval = evaluationRepository.findByRegistrationId(reg.getId())
                .orElse(null);

        boolean deadlineWarning = false;
        if (reg.getEvaluationSubmittedAt() != null) {
            long daysSinceEvaluation = ChronoUnit.DAYS.between(reg.getEvaluationSubmittedAt(), LocalDateTime.now());
            deadlineWarning = daysSinceEvaluation > 3;
        }

        FinalizationResponseDTO.FinalizationResponseDTOBuilder builder = FinalizationResponseDTO.builder()
                .registrationId(reg.getId())
                .studentFirstName(reg.getStudent().getFirstName())
                .studentLastName(reg.getStudent().getLastName())
                .studentEmail(reg.getStudent().getEmail())
                .companyName(reg.getCompanyName())
                .companyAddress(reg.getCompanyAddress())
                .startDate(reg.getStartDate())
                .endDate(reg.getEndDate())
                .status(reg.getStatus().name())
                .internshipType(reg.getInternshipType() != null ? reg.getInternshipType().name() : null)
                .evaluationSubmittedAt(reg.getEvaluationSubmittedAt())
                .deadlineWarning(deadlineWarning);

        if (report != null) {
            builder.reportId(report.getId())
                    .reportFileName(report.getOriginalFileName())
                    .reportFilePath(report.getFilePath())
                    .reportSubmittedAt(report.getCreatedAt());
        }

        if (eval != null) {
            builder.evaluationId(eval.getId())
                    .discipline(eval.getDiscipline())
                    .workEffort(eval.getWorkEffort())
                    .relations(eval.getRelations())
                    .attendanceNote(eval.getAttendanceNote())
                    .comprehension(eval.getComprehension())
                    .completionSpeed(eval.getCompletionSpeed())
                    .teamWork(eval.getTeamWork())
                    .programmingLevel(eval.getProgrammingLevel())
                    .engineeringRequirementMet(eval.isEngineeringRequirementMet())
                    .supervisorMajor(eval.getSupervisorMajor())
                    .finalGrade(eval.getFinalGrade())
                    .isSuccessful(eval.isSuccessful())
                    .digitalSignature(eval.getDigitalSignature());
        }

        return builder.build();
    }

    private void notifyStudent(InternshipRegistration reg, FinalizationRequestDTO request) {
        String studentEmail = reg.getStudent().getEmail();
        String firstName = reg.getStudent().getFirstName();
        String companyName = reg.getCompanyName();

        if (request.getOutcome() == FinalizationRequestDTO.FinalizationOutcome.SUCCESSFUL) {
            emailService.sendFinalizationSuccessToStudent(studentEmail, firstName, companyName);
        } else {
            emailService.sendFinalizationUnsuccessfulToStudent(
                    studentEmail, firstName, companyName, request.getFeedback());
        }
    }
}
