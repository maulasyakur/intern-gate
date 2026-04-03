package com.indefatigables.interngate.user;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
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

    @Column(nullable = false)
    private int academicYear;

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean isEligible = false;
}
