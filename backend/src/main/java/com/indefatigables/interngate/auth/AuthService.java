package com.indefatigables.interngate.auth;

import com.indefatigables.interngate.bilsis.BilsisRosterEntry;
import com.indefatigables.interngate.bilsis.BilsisRosterEntryRepository;
import com.indefatigables.interngate.mail.EmailService;
import com.indefatigables.interngate.user.Role;
import com.indefatigables.interngate.user.Student;
import com.indefatigables.interngate.user.User;
import com.indefatigables.interngate.user.UserRepository;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailService emailService;
    private final BilsisRosterEntryRepository rosterRepository;

    public AuthService(
            UserRepository userRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            PasswordResetTokenRepository passwordResetTokenRepository,
            EmailService emailService,
            BilsisRosterEntryRepository rosterRepository
    ) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.emailService = emailService;
        this.rosterRepository = rosterRepository;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (!request.email().endsWith("@cs.hacettepe.edu.tr")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email must end with @cs.hacettepe.edu.tr");
        }

        if (userRepository.findByEmail(request.email()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }

        // Consult the active BİLSİS roster — if this student appears in any active import, seed their
        // profile (studentNumber, academicYear, advisor) from the roster entry instead of using defaults.
        List<BilsisRosterEntry> rosterEntries = rosterRepository.findAllActiveByEmail(request.email());
        BilsisRosterEntry rosterEntry = rosterEntries.isEmpty() ? null : rosterEntries.get(0);

        String studentNumber = rosterEntry != null ? rosterEntry.getStudentNumber() : request.email().split("@")[0];
        int academicYear = rosterEntry != null && rosterEntry.getAcademicYear() > 0 ? rosterEntry.getAcademicYear() : 1;

        Student student = Student.builder()
            .firstName(request.firstName())
            .lastName(request.lastName())
            .email(request.email())
            .password(passwordEncoder.encode(request.password()))
            .role(Role.STUDENT)
            .mustChangePassword(false)
            .studentNumber(studentNumber)
            .academicYear(academicYear)
            .advisor(rosterEntry != null ? rosterEntry.getAdvisor() : null)
            .isEligible(false)
            .build();

        userRepository.save(student);

        return createAuthResponse(student);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials"));

        if (user.getPassword() == null || !passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid credentials");
        }

        refreshTokenRepository.deleteByUser(user);

        return createAuthResponse(user);
    }

    @Transactional
    public AuthResponse refreshAuth(String refreshTokenStr) {
        RefreshToken refreshToken = refreshTokenRepository
            .findByToken(refreshTokenStr)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token"));

        if (refreshToken.isRevoked() || refreshToken.getExpiryDate().isBefore(Instant.now())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Refresh token expired or revoked");
        }

        if (!jwtService.isRefreshTokenValid(refreshTokenStr)) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid refresh token");
        }

        User user = refreshToken.getUser();
        refreshToken.setRevoked(true);
        refreshTokenRepository.save(refreshToken);

        return createAuthResponse(user);
    }

    private AuthResponse createAuthResponse(User user) {
        String accessToken = jwtService.generateAccessToken(user);
        String refreshTokenStr = jwtService.generateRefreshToken(user);

        RefreshToken refreshToken = RefreshToken.builder()
            .token(refreshTokenStr)
            .user(user)
            .expiryDate(Instant.now().plus(7, ChronoUnit.DAYS))
            .build();
        refreshTokenRepository.save(refreshToken);

        return new AuthResponse(accessToken, refreshTokenStr, user.getRole().name(), user.isMustChangePassword());
    }

    @Transactional
    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPassword())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        user.setMustChangePassword(false);
        userRepository.save(user);
    }

    @Transactional
    public void forgotPassword(ForgotPasswordRequest request) {
        userRepository.findByEmail(request.email()).ifPresent(user -> {

            // delete existing token for user
            passwordResetTokenRepository.deleteByUser(user);
            passwordResetTokenRepository.flush();

            PasswordResetToken token = new PasswordResetToken();
            token.setToken(java.util.UUID.randomUUID().toString());
            token.setUser(user);
            token.setExpiresAt(java.time.LocalDateTime.now().plusHours(1));
            token.setUsed(false);

            passwordResetTokenRepository.save(token);

            emailService.sendPasswordResetLink(user.getEmail(), token.getToken());
        });
    }

    @Transactional
    public void resetPassword(ResetPasswordRequest request) {
        PasswordResetToken token = passwordResetTokenRepository.findByToken(request.token())
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid token"));

        if (token.isUsed()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Token already used");
        }

        if (token.getExpiresAt().isBefore(java.time.LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Token expired");
        }

        String newPassword = request.newPassword();
        if (newPassword.length() < 8 || !newPassword.matches(".*[A-Z].*") || !newPassword.matches(".*\\d.*")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password does not meet requirements");
        }

        User user = token.getUser();
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setMustChangePassword(false);
        userRepository.save(user);

        token.setUsed(true);
        passwordResetTokenRepository.save(token);
}

    public User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }
}