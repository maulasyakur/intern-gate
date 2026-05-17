package com.indefatigables.interngate.bilsis;

import com.indefatigables.interngate.internship.registration.InternshipType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface BilsisRosterEntryRepository extends JpaRepository<BilsisRosterEntry, Long> {

    Optional<BilsisRosterEntry> findByCourseTypeAndStudentNumber(InternshipType courseType, String studentNumber);

    @Query("SELECT e FROM BilsisRosterEntry e WHERE LOWER(e.email) = LOWER(:email) AND e.courseType = :courseType AND e.bilsisImport.active = true")
    Optional<BilsisRosterEntry> findActiveByEmailAndCourseType(@Param("email") String email, @Param("courseType") InternshipType courseType);

    @Query("SELECT e FROM BilsisRosterEntry e WHERE LOWER(e.email) = LOWER(:email) AND e.bilsisImport.active = true ORDER BY e.importedAt DESC")
    java.util.List<BilsisRosterEntry> findAllActiveByEmail(@Param("email") String email);

    long countByCourseTypeAndBilsisImport_ActiveTrue(InternshipType courseType);

    @Modifying
    @Query("DELETE FROM BilsisRosterEntry e WHERE e.bilsisImport.id = :importId")
    void deleteByImportId(@Param("importId") Long importId);
}
