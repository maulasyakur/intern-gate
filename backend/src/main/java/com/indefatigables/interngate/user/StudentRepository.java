package com.indefatigables.interngate.user;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByEmail(String email);

    Optional<Student> findByEmailIgnoreCase(String email);

    Optional<Student> findByStudentNumber(String studentNumber);

    long countByIsEligibleTrue();

    long countByIsEligibleTrueAndAcademicYear(int academicYear);
}
