package com.indefatigables.interngate.user;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

@Data
@EqualsAndHashCode(callSuper = true) 
@NoArgsConstructor
@AllArgsConstructor
@SuperBuilder
@Entity
@Table(name = "students")
public class Student extends User {

    @Column(unique = true, nullable = false)
    private String studentNumber;

    @Builder.Default
    @Column(nullable = false)
    private int academicYear = 1;

    @Builder.Default
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean isEligible = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "advisor_id")
    private Advisor advisor;
}
