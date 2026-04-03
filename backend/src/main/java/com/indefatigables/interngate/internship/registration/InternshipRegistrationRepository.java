package com.indefatigables.interngate.internship.registration;

import com.indefatigables.interngate.user.Student;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InternshipRegistrationRepository extends JpaRepository<InternshipRegistration, Long> {

    List<InternshipRegistration> findByStudent(Student student);

    List<InternshipRegistration> findByStatus(InternshipRegistrationStatus status);
}
