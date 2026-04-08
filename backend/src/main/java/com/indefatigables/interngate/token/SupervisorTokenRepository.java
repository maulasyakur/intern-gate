package com.indefatigables.interngate.token;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface SupervisorTokenRepository extends JpaRepository<SupervisorToken, Long> {

    // This is the "Search Engine" that finds the link between
    // the token string and the actual Registration entity.
    Optional<SupervisorToken> findByAccessToken(String accessToken);
}