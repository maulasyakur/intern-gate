package com.indefatigables.interngate.internship.evaluation;

import com.indefatigables.interngate.internship.registration.InternshipRegistration;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationRepository;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationStatus;
import com.indefatigables.interngate.mail.EmailService;
import com.indefatigables.interngate.token.SupervisorToken;
import com.indefatigables.interngate.token.SupervisorTokenRepository;
import com.indefatigables.interngate.token.SupervisorTokenService;
import lombok.RequiredArgsConstructor;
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
        emailService.sendSupervisorEvaluationRequest(registration.getSupervisorEmail(), token, otp, registration.getStudent().getFirstName() + registration.getStudent().getFirstName());
    }

    @Transactional
    public void submitEvaluation(SupervisorEvaluationRequestDTO dto) {
        // 1. Validate Token/OTP via existing logic structure
        SupervisorToken tokenEntity = tokenRepository.findByAccessToken(dto.getToken())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid token"));

        if (!tokenEntity.getVerificationCode().equals(dto.getOtp()) ||
                tokenEntity.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid or expired access");
        }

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

        // 3. Update Status (Unblocking UC07)
        registration.setStatus(InternshipRegistrationStatus.EVALUATION_SUBMITTED); // Ensure this transitions correctly in your ENUM logic
        // Recommendation: Update ENUM to include EVALUATION_SUBMITTED if needed
        registrationRepository.save(registration);
    }
}