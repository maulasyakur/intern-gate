package com.indefatigables.interngate.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.indefatigables.interngate.user.Admin;
import com.indefatigables.interngate.user.Advisor;
import com.indefatigables.interngate.user.Coordinator;
import com.indefatigables.interngate.user.Role;
import com.indefatigables.interngate.user.Student;
import com.indefatigables.interngate.user.UserRepository;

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
        if (userRepository.findByEmail("vance@cs.hacettepe.edu.tr").isEmpty()) {
            Coordinator coordinator = Coordinator.builder()
                .firstName("Eli")
                .lastName("Vance")
                .email("vance@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("VanceNeverDies!"))
                .role(Role.COORDINATOR)
                .mustChangePassword(true)
                .build();

            userRepository.save(coordinator);
            System.out.println("[DataSeeder] Seeded default coordinator account.");
        }

        if (userRepository.findByEmail("g-freeman@cs.hacettepe.edu.tr").isEmpty()) {
            Student student = Student.builder()
                .firstName("Gordon")
                .lastName("Freeman")
                .email("g-freeman@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("Crowbar1998!"))
                .role(Role.STUDENT)
                .mustChangePassword(true)
                .studentNumber("B2004199804")
                .academicYear(3)
                .build();

            userRepository.save(student);
            System.out.println("[DataSeeder] Seeded default student account.");
        }

        if (userRepository.findByEmail("firstyear@cs.hacettepe.edu.tr").isEmpty()) {
            Student firstYearStudent = Student.builder()
                .firstName("First")
                .lastName("Year")
                .email("firstyear@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("Test1234!"))
                .role(Role.STUDENT)
                .mustChangePassword(true)
                .studentNumber("B2000000001")
                .academicYear(1)
                .build();

            userRepository.save(firstYearStudent);
            System.out.println("[DataSeeder] Seeded first-year student account.");
        }

        if (userRepository.findByEmail("iroh@cs.hacettepe.edu.tr").isEmpty()) {
            Advisor advisor = Advisor.builder()
                .firstName("Uncle")
                .lastName("Iroh")
                .email("iroh@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("JasmineTea88!"))
                .role(Role.ADVISOR)
                .mustChangePassword(true)
                .build();

            userRepository.save(advisor);
            System.out.println("[DataSeeder] Seeded default advisor account.");
        }

        if (userRepository.findByEmail("gman@cs.hacettepe.edu.tr").isEmpty()) {
            Admin admin = Admin.builder()
                .firstName("The")
                .lastName("GMan")
                .email("gman@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("GMAN2004!"))
                .role(Role.ADMIN)
                .mustChangePassword(true)
                .build();

            userRepository.save(admin);
            System.out.println("[DataSeeder] Seeded default admin account.");
        }
    }
}
