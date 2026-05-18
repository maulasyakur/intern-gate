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

    @org.springframework.data.jpa.repository.Query("SELECT r.status AS status, COUNT(r) AS count FROM InternshipRegistration r GROUP BY r.status")
    List<StatusCount> countGroupedByStatus();

    @org.springframework.data.jpa.repository.Query("SELECT r.internshipType AS courseType, COUNT(r) AS count FROM InternshipRegistration r WHERE r.internshipType IS NOT NULL GROUP BY r.internshipType")
    List<CourseTypeCount> countGroupedByCourseType();

    interface StatusCount {
        InternshipRegistrationStatus getStatus();
        long getCount();
    }

    interface CourseTypeCount {
        InternshipType getCourseType();
        long getCount();
    }
}