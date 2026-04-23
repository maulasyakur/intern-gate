package com.indefatigables.interngate.token;

import com.indefatigables.interngate.internship.registration.InternshipRegistration;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationRepository;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationStatus;
import com.indefatigables.interngate.mail.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class SupervisorTokenService {

    private final SupervisorTokenRepository supervisorTokenRepository;
    private final InternshipRegistrationRepository internshipRegistrationRepository;
    private final EmailService emailService;

    @Value("${interngate.coordinator.email:coordinator@university.edu}")
    private String coordinatorEmail;

    @Transactional(readOnly = true)
    public void validateToken(String token) {
        SupervisorToken supervisorToken = supervisorTokenRepository.findByAccessToken(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid token"));

        if (supervisorToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.GONE, "Token has expired");
        }
    }

    @Transactional(readOnly = true)
    public SupervisorRegistrationDetailsDTO verify(String token, String otp) {
        SupervisorToken supervisorToken = findValidToken(token, otp);
        return toDetailsDTO(supervisorToken.getRegistration());
    }

    @Transactional
    public void confirm(String token, String otp) {
        SupervisorToken supervisorToken = findValidToken(token, otp);
        InternshipRegistration reg = supervisorToken.getRegistration();

        reg.setStatus(InternshipRegistrationStatus.ACTIVE);
        internshipRegistrationRepository.save(reg);
        supervisorTokenRepository.delete(supervisorToken);

        String studentName = reg.getStudent().getFirstName() + " " + reg.getStudent().getLastName();
        emailService.sendSupervisorConfirmedToStudent(reg.getStudent().getEmail(), reg.getStudent().getFirstName(), reg.getCompanyName());
        emailService.sendSupervisorConfirmedToCoordinator(coordinatorEmail, studentName, reg.getCompanyName());
    }

    @Transactional
    public void reject(String token, String otp, String feedback) {
        SupervisorToken supervisorToken = findValidToken(token, otp);
        InternshipRegistration reg = supervisorToken.getRegistration();

        reg.setStatus(InternshipRegistrationStatus.SUPERVISOR_REJECTED);
        reg.setSupervisorFeedback(feedback);
        internshipRegistrationRepository.save(reg);
        supervisorTokenRepository.delete(supervisorToken);

        String studentName = reg.getStudent().getFirstName() + " " + reg.getStudent().getLastName();
        emailService.sendSupervisorRejectedToStudent(reg.getStudent().getEmail(), reg.getStudent().getFirstName(), reg.getCompanyName(), feedback);
        emailService.sendSupervisorRejectedToCoordinator(coordinatorEmail, studentName, reg.getCompanyName(), feedback);
    }

    private SupervisorToken findValidToken(String token, String otp) {
        SupervisorToken supervisorToken = supervisorTokenRepository.findByAccessToken(token)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Invalid token"));

        if (supervisorToken.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.GONE, "Token has expired");
        }

        if (!supervisorToken.getVerificationCode().equals(otp)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid verification code");
        }

        if (supervisorToken.getRegistration().getStatus() != InternshipRegistrationStatus.AWAITING_SUPERVISOR) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Registration is not awaiting supervisor confirmation");
        }

        return supervisorToken;
    }

    private SupervisorRegistrationDetailsDTO toDetailsDTO(InternshipRegistration reg) {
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
}
