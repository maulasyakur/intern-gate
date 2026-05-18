package com.indefatigables.interngate.bilsis;

import com.indefatigables.interngate.internship.registration.InternshipType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BilsisImportRepository extends JpaRepository<BilsisImport, Long> {

    List<BilsisImport> findAllByOrderByImportedAtDesc();

    Optional<BilsisImport> findByCourseTypeAndActiveTrue(InternshipType courseType);
}
