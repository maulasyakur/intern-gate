package com.indefatigables.interngate.admin;

import com.indefatigables.interngate.user.*;
import com.indefatigables.interngate.mail.EmailService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final AdvisorRepository advisorRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;
    private final RuleConfigRepository ruleConfigRepository;

    @Transactional(readOnly = true)
    public List<UserListResponse> listUsers(Role role) {
        List<User> users = role == null
                ? userRepository.findAll()
                : userRepository.findByRole(role);

        return users.stream()
                .map(this::mapToListResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public UserResponse createUser(CreateUserRequest request) {
        // Check if email already exists
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
        }

        // Generate temporary password
        String tempPassword = generateTemporaryPassword();
        String encodedPassword = passwordEncoder.encode(tempPassword);

        User user;
        switch (request.getRole()) {
            case STUDENT -> {
                // Validate student-specific fields
                if (request.getStudentNumber() == null || request.getStudentNumber().trim().isEmpty()) {
                    throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Student number is required for students");
                }

                // Check if student number already exists
                if (studentRepository.findByStudentNumber(request.getStudentNumber()).isPresent()) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Student number already exists");
                }

                Student student = Student.builder()
                        .firstName(request.getFirstName())
                        .lastName(request.getLastName())
                        .email(request.getEmail())
                        .password(encodedPassword)
                        .role(Role.STUDENT)
                        .mustChangePassword(true)
                        .studentNumber(request.getStudentNumber())
                        .academicYear(request.getAcademicYear() != null ? request.getAcademicYear() : 1)
                        .isEligible(request.getIsEligible() != null ? request.getIsEligible() : false)
                        .build();

                // Link advisor if provided
                if (request.getAdvisorId() != null) {
                    Advisor advisor = advisorRepository.findById(request.getAdvisorId())
                            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Advisor not found"));
                    student.setAdvisor(advisor);
                }

                user = studentRepository.save(student);
            }
            case COORDINATOR -> {
                Coordinator coordinator = new Coordinator();
                coordinator.setFirstName(request.getFirstName());
                coordinator.setLastName(request.getLastName());
                coordinator.setEmail(request.getEmail());
                coordinator.setPassword(encodedPassword);
                coordinator.setRole(Role.COORDINATOR);
                coordinator.setMustChangePassword(true);
                user = userRepository.save(coordinator);
            }
            case ADVISOR -> {
                Advisor advisor = new Advisor();
                advisor.setFirstName(request.getFirstName());
                advisor.setLastName(request.getLastName());
                advisor.setEmail(request.getEmail());
                advisor.setPassword(encodedPassword);
                advisor.setRole(Role.ADVISOR);
                advisor.setMustChangePassword(true);
                user = userRepository.save(advisor);
            }
            case ADMIN -> {
                Admin admin = new Admin();
                admin.setFirstName(request.getFirstName());
                admin.setLastName(request.getLastName());
                admin.setEmail(request.getEmail());
                admin.setPassword(encodedPassword);
                admin.setRole(Role.ADMIN);
                admin.setMustChangePassword(true);
                user = userRepository.save(admin);
            }
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid role");
        }

        // Send welcome email with temporary password
        sendWelcomeEmail(user, tempPassword);

        return mapToResponse(user);
    }

    @Transactional
    public UserResponse updateUser(Long id, UpdateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        // Update common fields
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());

        // Update email if changed and not duplicate
        if (!user.getEmail().equals(request.getEmail())) {
            if (userRepository.findByEmail(request.getEmail()).isPresent()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already exists");
            }
            user.setEmail(request.getEmail());
        }

        // Update role if changed (requires casting to new type)
        if (user.getRole() != request.getRole()) {
            // Role change is complex - for now, just update the role field
            // In production, you might want to restrict role changes or handle them differently
            user.setRole(request.getRole());
        }

        // Update student-specific fields
        if (user.getRole() == Role.STUDENT && request.getAcademicYear() != null) {
            Student student = (Student) user;
            student.setAcademicYear(request.getAcademicYear());
            if (request.getIsEligible() != null) {
                student.setEligible(request.getIsEligible());
            }
            if (request.getStudentNumber() != null && !request.getStudentNumber().equals(student.getStudentNumber())) {
                // Check if new student number already exists
                if (studentRepository.findByStudentNumber(request.getStudentNumber()).isPresent()) {
                    throw new ResponseStatusException(HttpStatus.CONFLICT, "Student number already exists");
                }
                student.setStudentNumber(request.getStudentNumber());
            }
        }

        userRepository.save(user);
        return mapToResponse(user);
    }

    @Transactional
    public void deleteUser(Long id, String currentUserEmail) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        // Guard: cannot delete self
        if (user.getEmail().equals(currentUserEmail)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cannot delete your own account");
        }

        userRepository.delete(user);
    }

    @Transactional(readOnly = true)
    public RuleConfigResponse getConfig() {
        RuleConfig config = ruleConfigRepository.findTopByOrderByIdDesc()
                .orElseGet(() -> {
                    // Return default config if none exists
                    return RuleConfig.builder()
                            .minInternshipDurationDays(20)
                            .requireSemesterGap(true)
                            .reportDeadlineDays(30)
                            .evaluationDeadlineDays(7)
                            .build();
                });

        return RuleConfigResponse.builder()
                .id(config.getId())
                .minInternshipDurationDays(config.getMinInternshipDurationDays())
                .requireSemesterGap(config.isRequireSemesterGap())
                .reportDeadlineDays(config.getReportDeadlineDays())
                .evaluationDeadlineDays(config.getEvaluationDeadlineDays())
                .lastUpdatedAt(config.getUpdatedAt())
                .build();
    }

    @Transactional
    public RuleConfigResponse updateConfig(RuleConfigRequest request) {
        RuleConfig config = ruleConfigRepository.findTopByOrderByIdDesc()
                .orElse(new RuleConfig());

        config.setMinInternshipDurationDays(request.getMinInternshipDurationDays());
        config.setRequireSemesterGap(request.isRequireSemesterGap());
        config.setReportDeadlineDays(request.getReportDeadlineDays());
        config.setEvaluationDeadlineDays(request.getEvaluationDeadlineDays());

        config = ruleConfigRepository.save(config);

        return RuleConfigResponse.builder()
                .id(config.getId())
                .minInternshipDurationDays(config.getMinInternshipDurationDays())
                .requireSemesterGap(config.isRequireSemesterGap())
                .reportDeadlineDays(config.getReportDeadlineDays())
                .evaluationDeadlineDays(config.getEvaluationDeadlineDays())
                .lastUpdatedAt(config.getUpdatedAt())
                .build();
    }

    private UserListResponse mapToListResponse(User user) {
        UserListResponse.UserListResponseBuilder builder = UserListResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .mustChangePassword(user.isMustChangePassword());

        if (user.getRole() == Role.STUDENT) {
            Student student = (Student) user;
            builder.studentNumber(student.getStudentNumber())
                    .academicYear(student.getAcademicYear())
                    .isEligible(student.isEligible());
        }

        return builder.build();
    }

    private UserResponse mapToResponse(User user) {
        UserResponse.UserResponseBuilder builder = UserResponse.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .role(user.getRole())
                .createdAt(user.getCreatedAt())
                .mustChangePassword(user.isMustChangePassword());

        if (user.getRole() == Role.STUDENT) {
            Student student = (Student) user;
            builder.studentNumber(student.getStudentNumber())
                    .academicYear(student.getAcademicYear())
                    .isEligible(student.isEligible())
                    .advisorId(student.getAdvisor() != null ? student.getAdvisor().getId() : null);
        }

        return builder.build();
    }

    private String generateTemporaryPassword() {
        // Generate a secure temporary password
        // Format: 8 random chars + "Aa1!" to satisfy password requirements
        return UUID.randomUUID().toString().substring(0, 8) + "Aa1!";
    }

    private void sendWelcomeEmail(User user, String tempPassword) {
        String bodyHtml = String.format("""
            <p>An administrator has created an account for you in the InternGate system.</p>
            <p><strong>Your login credentials:</strong></p>
            <ul>
                <li>Email: %s</li>
                <li>Temporary Password: <code style="background: #f3f4f6; padding: 2px 6px; border-radius: 3px;">%s</code></li>
            </ul>
            <p>For security reasons, you will be required to change your password on first login.</p>
            <p><a href="http://localhost:3000/auth/sign-in" style="color: #dc2626; font-weight: bold;">Login to InternGate</a></p>
            """, user.getEmail(), tempPassword);

        emailService.sendConfirmationMail(
                user.getEmail(),
                "Welcome to InternGate - Your Account Has Been Created",
                "Hi " + user.getFirstName() + ",",
                bodyHtml
        );
    }
}
