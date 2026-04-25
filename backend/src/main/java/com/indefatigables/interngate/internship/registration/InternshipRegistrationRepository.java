package com.indefatigables.interngate.internship.registration;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.indefatigables.interngate.user.Student;

public interface InternshipRegistrationRepository extends JpaRepository<InternshipRegistration, Long> {

    List<InternshipRegistration> findByStudent(Student student);

    List<InternshipRegistration> findByStatus(InternshipRegistrationStatus status);

    Optional<InternshipRegistration> findByIdAndStudent(Long id, Student student);

    boolean existsByStudentIdAndCompanyNameIgnoreCase(Long studentId, String companyName);

    List<InternshipRegistration> findByStatusAndStudentAdvisorEmail(InternshipRegistrationStatus status, String advisorEmail);
}