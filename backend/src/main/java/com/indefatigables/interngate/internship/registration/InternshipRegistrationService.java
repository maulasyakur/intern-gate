package com.indefatigables.interngate.internship.registration;

import java.security.SecureRandom;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.indefatigables.interngate.mail.EmailService;
import com.indefatigables.interngate.token.SupervisorToken;
import com.indefatigables.interngate.token.SupervisorTokenRepository;
import com.indefatigables.interngate.user.Student;
import com.indefatigables.interngate.user.StudentRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class InternshipRegistrationService {

    private final InternshipRegistrationRepository repository;
    private final InternshipRegistrationRepository internshipRegistrationRepository;
    private final StudentRepository studentRepository;

    // TODO: replace with holidays fetched from semester config once the semester/ package is implemented (UC10) 
    private static final Set<LocalDate> PUBLIC_HOLIDAYS = Set.of();
    private final SupervisorTokenRepository supervisorTokenRepository;
    private final EmailService emailService;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    

    @Value("${interngate.registration.token-expiry-minutes:5}")
    private int expiryMinutes;

    public List<InternshipRegistrationResponseDTO> getPendingRegistrations() {
        return internshipRegistrationRepository.findByStatus(InternshipRegistrationStatus.PENDING).stream()
                .map(InternshipRegistrationMapper::toResponseDTO)
                .toList();
    }

    @Transactional
    public void approve(Long id) {
        InternshipRegistration reg = internshipRegistrationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (reg.getStatus() != InternshipRegistrationStatus.PENDING) { throw new ResponseStatusException(HttpStatus.CONFLICT, "Registration is not in PENDING status"); }

        reg.setStatus(InternshipRegistrationStatus.AWAITING_SUPERVISOR);

        String token = UUID.randomUUID().toString();
        String otp = String.format("%06d", SECURE_RANDOM.nextInt(1000000));

        SupervisorToken supervisorToken = SupervisorToken.builder()
                .accessToken(token)
                .verificationCode(otp)
                .expiresAt(LocalDateTime.now().plusMinutes(expiryMinutes))
                .registration(reg)
                .build();

        supervisorTokenRepository.save(supervisorToken);
        emailService.sendSupervisorToken(reg.getSupervisorEmail(), token, otp);
        internshipRegistrationRepository.save(reg);
    }

    @Transactional
    public void reject(Long id, String feedback) {
        if (feedback == null || feedback.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Feedback required");
        }
        InternshipRegistration reg = internshipRegistrationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (reg.getStatus() != InternshipRegistrationStatus.PENDING) { throw new ResponseStatusException(HttpStatus.CONFLICT, "Registration is not in PENDING status"); }

        reg.setStatus(InternshipRegistrationStatus.REJECTED);
        reg.setCoordinatorFeedback(feedback);
        internshipRegistrationRepository.save(reg);
    }

    @Transactional
    public void requestRevision(Long id, String feedback) {
        if (feedback == null || feedback.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Feedback required");
        }
        InternshipRegistration reg = internshipRegistrationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (reg.getStatus() != InternshipRegistrationStatus.PENDING)
         { throw new ResponseStatusException(HttpStatus.CONFLICT, "Registration is not in PENDING status"); }

        reg.setStatus(InternshipRegistrationStatus.REVISION_REQUIRED);
        reg.setCoordinatorFeedback(feedback);
        internshipRegistrationRepository.save(reg);
    }
    
    @Transactional
    public InternshipRegistrationResponseDTO submitRegistration(String email, InternshipRegistrationRequestDTO request) {
        Student student = getStudentByEmail(email);

        validateStudentEligibility(student);
        validateDates(request.getStartDate(), request.getEndDate());
        validateCompanyDuplicate(student, request.getCompanyName());
        validateMinimumWorkingDays(request.getStartDate(), request.getEndDate());

        InternshipRegistration registration = InternshipRegistration.builder()
                .student(student)
                .companyName(request.getCompanyName())
                .companyAddress(request.getCompanyAddress())
                .supervisorEmail(request.getSupervisorEmail())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .status(InternshipRegistrationStatus.PENDING)
                .build();

        InternshipRegistration saved = internshipRegistrationRepository.save(registration);
        return InternshipRegistrationMapper.toResponseDTO(saved);
    }

    @Transactional
    public void withdrawRegistration(String email, Long registrationId) {
        Student student = getStudentByEmail(email);

        InternshipRegistration registration = internshipRegistrationRepository
                .findByIdAndStudent(registrationId, student)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found"));

        if (registration.getStatus() != InternshipRegistrationStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only pending registrations can be withdrawn");
        }

        internshipRegistrationRepository.delete(registration);
    }

    @Transactional(readOnly = true)
    public List<InternshipRegistrationResponseDTO> getMyRegistrations(String email) {
        Student student = getStudentByEmail(email);

        return internshipRegistrationRepository.findByStudent(student)
                .stream()
                .map(InternshipRegistrationMapper::toResponseDTO)
                .toList();
    }

    private Student getStudentByEmail(String email) {
        return studentRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
    }

    private void validateStudentEligibility(Student student) {
        if (student.getAcademicYear() == 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "First-year students cannot apply for internship");
        }
        if (!student.isEligible()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Student is not eligible to apply");
        } 

    }

    private void validateDates(LocalDate startDate, LocalDate endDate) {
        if (endDate.isBefore(startDate)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End date cannot be before start date");
        }
    }

    private void validateCompanyDuplicate(Student student, String companyName) {
        boolean exists = internshipRegistrationRepository
                .existsByStudentIdAndCompanyNameIgnoreCase(student.getId(), companyName);

        if (exists) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You already have a registration for this company");
        }
    }

    private void validateMinimumWorkingDays(LocalDate startDate, LocalDate endDate) {
        long workingDays = countWorkingDays(startDate, endDate);

        if (workingDays < 20) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Internship must be at least 20 working days");
        }
    }

    private long countWorkingDays(LocalDate startDate, LocalDate endDate) {
        long count = 0;
        LocalDate current = startDate;

        while (!current.isAfter(endDate)) {
            if (isWorkingDay(current)) {
                count++;
            }
            current = current.plusDays(1);
        }

        return count;
    }

    private boolean isWorkingDay(LocalDate date) {
        DayOfWeek day = date.getDayOfWeek();

        boolean isWeekend = day == DayOfWeek.SATURDAY || day == DayOfWeek.SUNDAY;
        boolean isHoliday = PUBLIC_HOLIDAYS.contains(date);

        return !isWeekend && !isHoliday;
    }
}