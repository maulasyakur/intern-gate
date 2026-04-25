package com.indefatigables.interngate.internship.evaluation;

import com.indefatigables.interngate.internship.registration.InternshipRegistration;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationRepository;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationStatus;
import com.indefatigables.interngate.mail.EmailService;
import com.indefatigables.interngate.token.SupervisorRegistrationDetailsDTO;
import com.indefatigables.interngate.token.SupervisorToken;
import com.indefatigables.interngate.token.SupervisorTokenRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SupervisorEvaluationService {

    private final SupervisorEvaluationRepository evaluationRepository;
    private final InternshipRegistrationRepository registrationRepository;
    private final SupervisorTokenRepository tokenRepository;
    private final EmailService emailService;

    @Value("${interngate.coordinator.email:coordinator@university.edu}")
    private String coordinatorEmail;

    @Transactional(readOnly = true)
    public void validateToken(String token) {
        SupervisorToken tokenEntity = tokenRepository.findByAccessToken(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid token"));

        if (tokenEntity.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.GONE, "Token has expired"); // 410 Expired
        }
    }

    @Transactional(readOnly = true)
    public SupervisorRegistrationDetailsDTO verifyAndGetDetails(String token, String otp) {
        SupervisorToken tokenEntity = tokenRepository.findByAccessToken(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid token"));

        if (!tokenEntity.getVerificationCode().equals(otp)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid OTP");
        }

        if (tokenEntity.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.GONE, "Token has expired");
        }

        InternshipRegistration reg = tokenEntity.getRegistration();

        // Return details for the frontend form
        return SupervisorRegistrationDetailsDTO.builder()
                .id(reg.getId())
                .studentFirstName(reg.getStudent().getFirstName())
                .studentLastName(reg.getStudent().getLastName())
                .companyName(reg.getCompanyName())
                .companyAddress(reg.getCompanyAddress())
                .startDate(reg.getStartDate())
                .endDate(reg.getEndDate())
                .status(reg.getStatus())
                .build();
    }
    /**
     * Triggered by InternshipReportService (UC05)
     */
    @Transactional
    public void triggerEvaluationFlow(InternshipRegistration registration) {
        // Create fresh token for evaluation phase
        String token = UUID.randomUUID().toString();
        String otp = String.format("%06d", (int) (Math.random() * 1000000));

        SupervisorToken supervisorToken = SupervisorToken.builder()
                .accessToken(token)
                .verificationCode(otp)
                .registration(registration)
                .expiresAt(LocalDateTime.now().plusDays(3)) // 72-hour expiry
                .build();

        tokenRepository.save(supervisorToken);
        emailService.sendSupervisorEvaluationRequest(registration.getSupervisorEmail(), token, otp, registration.getStudent().getFirstName() + registration.getStudent().getLastName());
    }

    @Transactional
    public void submitEvaluation(SupervisorEvaluationRequestDTO dto) {
        verifyAndGetDetails(dto.getToken(), dto.getOtp());

        // 1. Validate Token/OTP via existing logic structure
        SupervisorToken tokenEntity = tokenRepository.findByAccessToken(dto.getToken())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid token"));
        InternshipRegistration registration = tokenEntity.getRegistration();

        // 2. Save Evaluation
        SupervisorEvaluation evaluation = SupervisorEvaluation.builder()
                .registration(registration)
                .discipline(dto.getDiscipline())
                .workEffort(dto.getWorkEffort())
                .relations(dto.getRelations())
                .attendanceNote(dto.getAttendanceNote())
                .comprehension(dto.getComprehension())
                .completionSpeed(dto.getCompletionSpeed())
                .teamWork(dto.getTeamWork())
                .programmingLevel(dto.getProgrammingLevel())
                .engineeringRequirementMet(dto.isEngineeringRequirementMet())
                .supervisorMajor(dto.getSupervisorMajor())
                .finalGrade(dto.getFinalGrade())
                .isSuccessful(dto.isSuccessful())
                .digitalSignature(dto.getDigitalSignature())
                .build();

        evaluationRepository.save(evaluation);
        tokenRepository.delete(tokenEntity);

        // 3. Update Status (Unblocking UC07)
        registration.setStatus(InternshipRegistrationStatus.EVALUATION_SUBMITTED); // Ensure this transitions correctly in your ENUM logic

        // Recommendation: Update ENUM to include EVALUATION_SUBMITTED if needed
        registrationRepository.save(registration);
        notifyStakeholders(registration);
    }

    private void notifyStakeholders(InternshipRegistration registration) {
        String studentName = registration.getStudent().getFirstName() + " " + registration.getStudent().getLastName();

        // Notify Student
        emailService.sendEvaluationSubmittedToStudent(
                registration.getStudent().getEmail(),
                registration.getStudent().getFirstName()
        );

        // Notify Coordinator
        emailService.sendEvaluationSubmittedToCoordinator(
                coordinatorEmail,
                studentName
        );
    }
}