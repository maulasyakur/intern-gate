package com.indefatigables.interngate.internship.report;

import com.indefatigables.interngate.user.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface InternshipReportRepository extends JpaRepository<InternshipReport, Long> {

    List<InternshipReport> findByStudent(Student student);

    boolean existsByInternshipRegistrationId(Long registrationId);

    Optional<InternshipReport> findByInternshipRegistrationId(Long registrationId);
}