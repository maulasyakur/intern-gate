package com.indefatigables.interngate.config;

import com.indefatigables.interngate.user.Coordinator;
import com.indefatigables.interngate.user.Role;
import com.indefatigables.interngate.user.UserRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (userRepository.findByEmail("coordinator@cs.hacettepe.edu.tr").isEmpty()) {
            Coordinator coordinator = Coordinator.builder()
                .firstName("Internship")
                .lastName("Coordinator")
                .email("coordinator@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("Coord2026!"))
                .role(Role.COORDINATOR)
                .mustChangePassword(true)
                .build();

            userRepository.save(coordinator);
            System.out.println("[DataSeeder] Seeded default coordinator account.");
        }
    }
}
