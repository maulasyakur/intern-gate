package com.indefatigables.interngate.user;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface AdvisorRepository extends JpaRepository<Advisor, Long> {
    Optional<Advisor> findByEmail(String email);

    @Query("SELECT a FROM Advisor a WHERE LOWER(a.firstName) = LOWER(:firstName) AND LOWER(a.lastName) = LOWER(:lastName)")
    Optional<Advisor> findByFullNameIgnoreCase(@Param("firstName") String firstName, @Param("lastName") String lastName);

    boolean existsByEmail(String email);
}
