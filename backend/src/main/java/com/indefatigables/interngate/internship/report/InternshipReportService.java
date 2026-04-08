package com.indefatigables.interngate.internship.report;

import com.indefatigables.interngate.internship.registration.InternshipRegistration;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationRepository;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationStatus;
import com.indefatigables.interngate.user.Student;
import com.indefatigables.interngate.user.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class InternshipReportService {

    private final InternshipReportRepository internshipReportRepository;
    private final InternshipRegistrationRepository internshipRegistrationRepository;
    private final StudentRepository studentRepository;
    private final JavaMailSender mailSender;

    @Value("${report.upload.dir:uploads/reports}")
    private String uploadDir;

    private static final long MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

    @Transactional
    public InternshipReportResponseDTO uploadReport(String email, Long registrationId, MultipartFile file) {
        Student student = getStudentByEmail(email);
        InternshipRegistration registration = getActiveRegistration(student, registrationId);

        validateFile(file);
        validateNoDuplicateReport(registrationId);

        String filePath = saveFileToDisk(file, student.getId(), registrationId);

        InternshipReport report = InternshipReport.builder()
                .student(student)
                .internshipRegistration(registration)
                .filePath(filePath)
                .originalFileName(file.getOriginalFilename())
                .build();

        InternshipReport saved = internshipReportRepository.save(report);

        // Update registration status
        registration.setStatus(InternshipRegistrationStatus.REPORT_SUBMITTED);
        internshipRegistrationRepository.save(registration);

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

    private void validateFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No file uploaded");
        }

        String contentType = file.getContentType();
        if (!"application/pdf".equals(contentType)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only PDF files are accepted");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File size must not exceed 10MB");
        }
    }

    private void validateNoDuplicateReport(Long registrationId) {
        if (internshipReportRepository.existsByInternshipRegistrationId(registrationId)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "A report has already been submitted for this internship");
        }
    }

    private String saveFileToDisk(MultipartFile file, Long studentId, Long registrationId) {
        try {
            Path dir = Paths.get(uploadDir, String.valueOf(studentId), String.valueOf(registrationId));
            Files.createDirectories(dir);

            String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
            Path destination = dir.resolve(filename);
            file.transferTo(destination.toFile());

            return destination.toString();
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to save file");
        }
    }

    private void sendNotifications(Student student, InternshipRegistration registration) {
        // Notify student
        SimpleMailMessage studentMail = new SimpleMailMessage();
        studentMail.setTo(student.getEmail());
        studentMail.setSubject("Internship Report Submitted");
        studentMail.setText("Hi " + student.getFirstName() + ",\n\n" +
                "Your internship report for " + registration.getCompanyName() +
                " has been successfully submitted. The coordinator will review it shortly.\n\nInternGate");
        mailSender.send(studentMail);

        // Notify supervisor
        SimpleMailMessage supervisorMail = new SimpleMailMessage();
        supervisorMail.setTo(registration.getSupervisorEmail());
        supervisorMail.setSubject("Student Internship Report Submitted — Evaluation Required");
        supervisorMail.setText("Dear Supervisor,\n\n" +
                student.getFirstName() + " " + student.getLastName() +
                " has submitted their internship report for the internship at " +
                registration.getCompanyName() +
                ". Please submit your evaluation documents.\n\nInternGate");
        mailSender.send(supervisorMail);
    }
}