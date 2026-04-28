package com.indefatigables.interngate.internship.registration;

import com.indefatigables.interngate.user.Student;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "internship_registrations")
public class InternshipRegistration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @Column(nullable = false)
    private String companyName;

    @Column(nullable = false)
    private String companyAddress;

    @Column(nullable = false)
    private String supervisorEmail;

    @Column(nullable = false)
    private LocalDate startDate;

    @Column(nullable = false)
    private LocalDate endDate;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private InternshipRegistrationStatus status = InternshipRegistrationStatus.PENDING;

    @Enumerated(EnumType.STRING)
    @Column(nullable = true)
    private InternshipType internshipType;

    @Column(nullable = true)
    private Boolean isMultidisciplinary;

    @Column(nullable = true)
    private String commitmentDocumentPath;

    @Column(nullable = true)
    private String coordinatorFeedback;

    @Column(nullable = true)
    private String supervisorFeedback;

    @Column(nullable = true)
    private String advisorFeedback;

    @Column(nullable = true)
    private LocalDateTime evaluationSubmittedAt;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
