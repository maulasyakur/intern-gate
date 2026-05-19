package com.indefatigables.interngate.admin;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "rule_configs")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RuleConfig {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Integer minInternshipDurationDays;

    @Column(nullable = false)
    private boolean requireSemesterGap;

    @Column(nullable = false)
    private Integer reportDeadlineDays;

    @Column(nullable = false)
    private Integer evaluationDeadlineDays;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private LocalDateTime updatedAt;
}
