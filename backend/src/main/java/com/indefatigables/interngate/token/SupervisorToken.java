package com.indefatigables.interngate.token;

import java.time.LocalDateTime;

import com.indefatigables.interngate.internship.registration.InternshipRegistration;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "supervisor_access_tokens") // Matches ERD
public class SupervisorToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "access_token", nullable = false, unique = true)
    private String accessToken; // Matches access_token in ERD

    @Column(name = "verification_code", nullable = false)
    private String verificationCode; // Matches verification_code in ERD

    @Column(name = "expires_at", nullable = false)
    private LocalDateTime expiresAt; // Matches expires_at in ERD

    @OneToOne
    @JoinColumn(name = "application_id", nullable = false) // Matches application_id in ERD
    private InternshipRegistration registration;
}