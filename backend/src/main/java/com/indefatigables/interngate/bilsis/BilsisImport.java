package com.indefatigables.interngate.bilsis;

import com.indefatigables.interngate.internship.registration.InternshipType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "bilsis_imports")
public class BilsisImport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String label;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private InternshipType courseType;

    @Column(nullable = false)
    private boolean active;

    @Column(nullable = false)
    private int matchedCount;

    @Column(nullable = false)
    private int unmatchedCount;

    @Column(nullable = false)
    private Instant importedAt;

    @Column(nullable = false)
    private String importedByEmail;
}
