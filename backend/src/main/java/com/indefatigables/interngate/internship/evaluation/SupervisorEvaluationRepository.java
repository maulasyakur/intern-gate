package com.indefatigables.interngate.internship.evaluation;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface SupervisorEvaluationRepository extends JpaRepository<SupervisorEvaluation, Long> {
    Optional<SupervisorEvaluation> findByRegistrationId(Long registrationId);
}