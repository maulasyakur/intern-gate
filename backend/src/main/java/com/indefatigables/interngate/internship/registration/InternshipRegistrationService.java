package com.indefatigables.interngate.internship.registration;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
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
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import com.indefatigables.interngate.admin.RuleConfigRepository;
import com.indefatigables.interngate.mail.EmailService;
import com.indefatigables.interngate.token.SupervisorToken;
import com.indefatigables.interngate.token.SupervisorTokenRepository;
import com.indefatigables.interngate.user.Advisor;
import com.indefatigables.interngate.user.Student;
import com.indefatigables.interngate.user.StudentRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class InternshipRegistrationService {

    private final InternshipRegistrationRepository internshipRegistrationRepository;
    private final StudentRepository studentRepository;
    private final SupervisorTokenRepository supervisorTokenRepository;
    private final EmailService emailService;
    private final RuleConfigRepository ruleConfigRepository;

    // TODO: replace with holidays fetched from semester config once UC10 is implemented
    private static final Set<LocalDate> PUBLIC_HOLIDAYS = Set.of();
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024;

    @Value("${interngate.registration.token-expiry-minutes:1440}")
    private int expiryMinutes;

    @Value("${commitment.upload.dir:uploads/multidisciplinary-docs}")
    private String commitmentUploadDir;

    @Value("${interngate.coordinator.email:coordinator@university.edu}")
    private String coordinatorEmail;

    public List<InternshipRegistrationResponseDTO> getPendingRegistrations() {
        return internshipRegistrationRepository.findByStatus(InternshipRegistrationStatus.PENDING).stream()
                .map(InternshipRegistrationMapper::toResponseDTO)
                .toList();
    }

    @Transactional
    public void approve(Long id) {
        InternshipRegistration reg = internshipRegistrationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (reg.getStatus() != InternshipRegistrationStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Registration is not in PENDING status");
        }

        if (reg.getInternshipType() == InternshipType.BBM425) {
            if (reg.getCommitmentDocumentPath() == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                        "Commitment document must be uploaded before approval");
            }
            reg.setStatus(InternshipRegistrationStatus.AWAITING_ADVISOR);
            internshipRegistrationRepository.save(reg);
            emailService.sendCoordinatorApprovedToStudent(
                    reg.getStudent().getEmail(),
                    reg.getStudent().getFirstName(),
                    reg.getCompanyName(),
                    true);

            Advisor advisor = reg.getStudent().getAdvisor();
            if (advisor != null) {
                String studentName = reg.getStudent().getFirstName() + " " + reg.getStudent().getLastName();
                emailService.sendAdvisorCommitmentReview(
                        advisor.getEmail(), studentName, reg.getIsMultidisciplinary(), reg.getId());
            }
        } else {
            triggerSupervisorFlow(reg);
            emailService.sendCoordinatorApprovedToStudent(
                    reg.getStudent().getEmail(),
                    reg.getStudent().getFirstName(),
                    reg.getCompanyName(),
                    false);
        }
    }

    @Transactional
    public void reject(Long id, String feedback) {
        if (feedback == null || feedback.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Feedback required");
        }
        InternshipRegistration reg = internshipRegistrationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (reg.getStatus() != InternshipRegistrationStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Registration is not in PENDING status");
        }

        reg.setStatus(InternshipRegistrationStatus.REJECTED);
        reg.setCoordinatorFeedback(feedback);
        internshipRegistrationRepository.save(reg);
        emailService.sendCoordinatorRejectedToStudent(
                reg.getStudent().getEmail(),
                reg.getStudent().getFirstName(),
                reg.getCompanyName(),
                feedback);
    }

    @Transactional
    public void requestRevision(Long id, String feedback) {
        if (feedback == null || feedback.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Feedback required");
        }
        InternshipRegistration reg = internshipRegistrationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        if (reg.getStatus() != InternshipRegistrationStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Registration is not in PENDING status");
        }

        reg.setStatus(InternshipRegistrationStatus.REVISION_REQUIRED);
        reg.setCoordinatorFeedback(feedback);
        internshipRegistrationRepository.save(reg);
        emailService.sendCoordinatorRevisionToStudent(
                reg.getStudent().getEmail(),
                reg.getStudent().getFirstName(),
                reg.getCompanyName(),
                feedback);
    }

    @Transactional
    public InternshipRegistrationResponseDTO submitRegistration(String email, InternshipRegistrationRequestDTO request) {
        Student student = getStudentByEmail(email);

        validateStudentEligibility(student);
        validateDates(request.getStartDate(), request.getEndDate());
        validateCompanyDuplicate(student, request.getCompanyName());
        validateMinimumWorkingDays(request.getStartDate(), request.getEndDate());

        InternshipType internshipType = student.getAcademicYear() == 3 ? InternshipType.BBM425 : InternshipType.BBM325;

        if (internshipType == InternshipType.BBM425 && request.getIsMultidisciplinary() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Third-year students must specify whether the internship is multidisciplinary");
        }

        InternshipRegistration registration = InternshipRegistration.builder()
                .student(student)
                .companyName(request.getCompanyName())
                .companyAddress(request.getCompanyAddress())
                .supervisorEmail(request.getSupervisorEmail())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .status(InternshipRegistrationStatus.PENDING)
                .internshipType(internshipType)
                .isMultidisciplinary(internshipType == InternshipType.BBM425 ? request.getIsMultidisciplinary() : null)
                .build();

        InternshipRegistration saved = internshipRegistrationRepository.save(registration);
        String studentName = student.getFirstName() + " " + student.getLastName();
        emailService.sendRegistrationSubmittedToStudent(
                student.getEmail(),
                student.getFirstName(),
                saved.getCompanyName());
        emailService.sendRegistrationSubmittedToCoordinator(
                coordinatorEmail,
                studentName,
                saved.getCompanyName(),
                saved.getInternshipType().name());
        return InternshipRegistrationMapper.toResponseDTO(saved);
    }

    @Transactional
    public void uploadCommitmentDocument(String email, Long registrationId, MultipartFile file) {
        Student student = getStudentByEmail(email);

        InternshipRegistration reg = internshipRegistrationRepository
                .findByIdAndStudent(registrationId, student)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found"));

        if (reg.getInternshipType() != InternshipType.BBM425) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Commitment documents are only required for BBM425 registrations");
        }
        if (reg.getStatus() != InternshipRegistrationStatus.PENDING) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Document can only be uploaded while registration is pending");
        }

        validateCommitmentFile(file);

        String filePath = saveCommitmentFileToDisk(file, student.getId(), registrationId);
        reg.setCommitmentDocumentPath(filePath);
        internshipRegistrationRepository.save(reg);
    }

    @Transactional
    public void resubmitCommitmentDocument(String email, Long registrationId, MultipartFile file) {
        Student student = getStudentByEmail(email);

        InternshipRegistration reg = internshipRegistrationRepository
                .findByIdAndStudent(registrationId, student)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found"));

        if (reg.getStatus() != InternshipRegistrationStatus.ADVISOR_REVISION_REQUIRED) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Document resubmission only allowed when advisor requested revision");
        }

        validateCommitmentFile(file);

        String filePath = saveCommitmentFileToDisk(file, student.getId(), registrationId);
        reg.setCommitmentDocumentPath(filePath);
        reg.setAdvisorFeedback(null);
        reg.setStatus(InternshipRegistrationStatus.AWAITING_ADVISOR);
        internshipRegistrationRepository.save(reg);

        Advisor advisor = reg.getStudent().getAdvisor();
        if (advisor != null) {
            String studentName = student.getFirstName() + " " + student.getLastName();
            emailService.sendDocumentResubmittedToAdvisor(advisor.getEmail(), studentName);
        }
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

    // Called by AdvisorCommitmentService after advisor approves
    @Transactional
    public void triggerSupervisorFlow(InternshipRegistration reg) {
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
        int minDays = ruleConfigRepository.findTopByOrderByIdDesc()
                .map(c -> c.getMinInternshipDurationDays())
                .orElse(20);
        long workingDays = countWorkingDays(startDate, endDate);
        if (workingDays < minDays) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Internship must be at least " + minDays + " working days");
        }
    }

    private void validateCommitmentFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No file uploaded");
        }
        if (!"application/pdf".equals(file.getContentType())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PDF files are accepted");
        }
        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File size must not exceed 10MB");
        }
    }

    private String saveCommitmentFileToDisk(MultipartFile file, Long studentId, Long registrationId) {
        try {
            Path dir = Paths.get(commitmentUploadDir).toAbsolutePath()
                    .resolve(String.valueOf(studentId))
                    .resolve(String.valueOf(registrationId));
            Files.createDirectories(dir);

            String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path destination = dir.resolve(filename);
            Files.copy(file.getInputStream(), destination, StandardCopyOption.REPLACE_EXISTING);

            return destination.toString();
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to save file");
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
