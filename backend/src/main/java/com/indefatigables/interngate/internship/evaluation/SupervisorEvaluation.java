package com.indefatigables.interngate.internship.evaluation;

import com.indefatigables.interngate.internship.registration.InternshipRegistration;
import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Data
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "supervisor_evaluations")
public class SupervisorEvaluation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(optional = false)
    @JoinColumn(name = "registration_id", nullable = false, unique = true)
    private InternshipRegistration registration;

    // A. General Behavior (1-5)
    @Min(1) @Max(5) private int discipline;
    @Min(1) @Max(5) private int workEffort;
    @Min(1) @Max(5) private int relations;
    private String attendanceNote;

    // B. Performance (1-5)
    @Min(1) @Max(5) private int comprehension;
    @Min(1) @Max(5) private int completionSpeed;
    @Min(1) @Max(5) private int teamWork;
    @Min(1) @Max(5) private int programmingLevel;

    // C. Engineering Requirement & Results
    private boolean engineeringRequirementMet;
    private String supervisorMajor; // e.g., "Computer Engineer"

    @Min(0) @Max(100)
    private int finalGrade;
    private boolean isSuccessful;

    @Lob
    @Column(columnDefinition = "TEXT")
    private String digitalSignature; // Base64 signature string

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime submittedAt;
}