package com.indefatigables.interngate.internship.report;

import com.indefatigables.interngate.bilsis.BilsisRosterEntryRepository;
import com.indefatigables.interngate.internship.evaluation.SupervisorEvaluationService;
import com.indefatigables.interngate.internship.registration.InternshipRegistration;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationRepository;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationStatus;
import com.indefatigables.interngate.internship.registration.InternshipType;
import com.indefatigables.interngate.mail.EmailService;
import com.indefatigables.interngate.user.Student;
import com.indefatigables.interngate.user.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InternshipReportService {

    private final InternshipReportRepository internshipReportRepository;
    private final InternshipRegistrationRepository internshipRegistrationRepository;
    private final StudentRepository studentRepository;
    private final BilsisRosterEntryRepository rosterRepository;
    private final EmailService emailService;

    // TODO: inject SemesterService when available for real deadline logic
    // private final SemesterService semesterService;

    private final SupervisorEvaluationService evaluationService;
    @Value("${report.upload.dir:uploads/reports}")
    private String uploadDir;

    @Value("${interngate.coordinator.email:coordinator@university.edu}")
    private String coordinatorEmail;

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

    @Transactional
    public InternshipReportResponseDTO uploadReport(String email, Long registrationId, MultipartFile file) {
        Student student = getStudentByEmail(email);
        InternshipRegistration registration = getActiveRegistration(student, registrationId);

        // TODO: Replace stub with real SemesterService call once that service exists.
        // The use case requires submission within 1 month of the following course
        // period start.
        assertWithinSubmissionWindow();

        // UC10 gate: the student must appear in the active BİLSİS roster for the course matching
        // this registration's internshipType before they can submit a report.
        assertStudentEnrolledInRequiredCourse(student, registration.getInternshipType());

        validateFile(file);
        validateNoDuplicateReport(registrationId);

        String filePath = saveFileToDisk(file, student.getId(), registrationId);

        InternshipReport report = InternshipReport.builder()
                .student(student)
                .internshipRegistration(registration)
                .filePath(filePath)
                .originalFileName(file.getOriginalFilename())
                .fileSize(file.getSize())
                .build();

        InternshipReport saved = internshipReportRepository.save(report);

        registration.setStatus(InternshipRegistrationStatus.REPORT_SUBMITTED);
        internshipRegistrationRepository.save(registration);

        evaluationService.triggerEvaluationFlow(registration);
        sendNotifications(student, registration);

        return InternshipReportMapper.toResponseDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<InternshipReportResponseDTO> getMyReports(String email) {
        Student student = getStudentByEmail(email);
        return internshipReportRepository.findByStudent(student)
                .stream()
                .map(InternshipReportMapper::toResponseDTO)
                .toList();
    }

    // -------------------------------------------------------------------------
    // Private helpers
    // -------------------------------------------------------------------------

    private Student getStudentByEmail(String email) {
        return studentRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
    }

    private InternshipRegistration getActiveRegistration(Student student, Long registrationId) {
        InternshipRegistration registration = internshipRegistrationRepository
                .findByIdAndStudent(registrationId, student)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Registration not found"));

        if (registration.getStatus() != InternshipRegistrationStatus.ACTIVE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Report can only be submitted for an active internship");
        }

        return registration;
    }

    /**
     * Stub — replace with a real SemesterService call once that service exists.
     * Should throw 403 if the current date is outside the 1-month window
     * after the following course period starts.
     */
    private void assertWithinSubmissionWindow() {
        // TODO: implement using SemesterService
        // boolean open = semesterService.isReportSubmissionOpen();
        // if (!open) throw new ResponseStatusException(HttpStatus.FORBIDDEN,
        //         "Report submission window is closed");
    }

    /**
     * UC10 ↔ UC05: report submission is gated on the student appearing in the currently active
     * BİLSİS roster for the registration's course (BBM325 or BBM425). The coordinator imports the
     * roster after course-enrollment closes each fall — without that import, no reports go through.
     */
    private void assertStudentEnrolledInRequiredCourse(Student student, InternshipType courseType) {
        if (courseType == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                "Registration has no internship type — cannot determine required course");
        }
        boolean enrolled = rosterRepository
            .findActiveByEmailAndCourseType(student.getEmail(), courseType)
            .isPresent();
        if (!enrolled) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                "You must be enrolled in " + courseType + " in BİLSİS this semester before submitting a report.");
        }
    }

    private void validateFile(MultipartFile file) {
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

    private void validateNoDuplicateReport(Long registrationId) {
        if (internshipReportRepository.existsByInternshipRegistrationId(registrationId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "A report has already been submitted for this internship");
        }
    }

    private String saveFileToDisk(MultipartFile file, Long studentId, Long registrationId) {
        try {
            Path dir = Paths.get(uploadDir).toAbsolutePath()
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

    private void sendNotifications(Student student, InternshipRegistration registration) {
        String studentName = student.getFirstName() + " " + student.getLastName();
        emailService.sendReportSubmittedToStudent(
                student.getEmail(),
                student.getFirstName(),
                registration.getCompanyName());
        emailService.sendReportSubmittedToSupervisor(
                registration.getSupervisorEmail(),
                studentName,
                registration.getCompanyName());
        emailService.sendReportSubmittedToCoordinator(
                coordinatorEmail,
                studentName,
                registration.getCompanyName());
    }
}
