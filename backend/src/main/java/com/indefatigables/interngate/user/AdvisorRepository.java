package com.indefatigables.interngate.user;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface AdvisorRepository extends JpaRepository<Advisor, Long> {
    Optional<Advisor> findByEmail(String email);

    // REPLACE strips U+0307 (combining dot above) that Java inserts when lowercasing Turkish İ — without it,
    // 'Şahi̇n' (stored) and 'ŞAHİN' (input) won't match and duplicate advisors get created.
    @Query("SELECT a FROM Advisor a WHERE LOWER(REPLACE(a.firstName, '̇', '')) = LOWER(REPLACE(:firstName, '̇', '')) AND LOWER(REPLACE(a.lastName, '̇', '')) = LOWER(REPLACE(:lastName, '̇', ''))")
    Optional<Advisor> findByFullNameIgnoreCase(@Param("firstName") String firstName, @Param("lastName") String lastName);

    boolean existsByEmail(String email);
}
