package com.indefatigables.interngate.admin;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RuleConfigRepository extends JpaRepository<RuleConfig, Long> {
    // Get the most recent config
    Optional<RuleConfig> findTopByOrderByIdDesc();
}
