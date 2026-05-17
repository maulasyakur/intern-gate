package com.indefatigables.interngate.config;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import com.indefatigables.interngate.internship.registration.InternshipRegistration;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationRepository;
import com.indefatigables.interngate.internship.registration.InternshipRegistrationStatus;
import com.indefatigables.interngate.internship.registration.InternshipType;
import com.indefatigables.interngate.user.Admin;
import com.indefatigables.interngate.user.Advisor;
import com.indefatigables.interngate.user.AdvisorRepository;
import com.indefatigables.interngate.user.Coordinator;
import com.indefatigables.interngate.user.Role;
import com.indefatigables.interngate.user.Student;
import com.indefatigables.interngate.user.StudentRepository;
import com.indefatigables.interngate.user.UserRepository;

import java.time.LocalDate;
import java.util.List;

@Component
public class DataSeeder implements ApplicationRunner {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final AdvisorRepository advisorRepository;
    private final InternshipRegistrationRepository registrationRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository,
                      StudentRepository studentRepository,
                      AdvisorRepository advisorRepository,
                      InternshipRegistrationRepository registrationRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.advisorRepository = advisorRepository;
        this.registrationRepository = registrationRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (userRepository.findByEmail("coordinator@cs.hacettepe.edu.tr").isEmpty()) {
            Coordinator coordinator = Coordinator.builder()
                .firstName("Coordinator")
                .lastName("Account")
                .email("coordinator@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("Coordinator123!"))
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
                .mustChangePassword(false)
                .studentNumber("2004199804")
                .academicYear(3)
                .isEligible(true)
                .build();

            userRepository.save(student);
            System.out.println("[DataSeeder] Seeded default student account.");
        }

        if (userRepository.findByEmail("2ndyear@cs.hacettepe.edu.tr").isEmpty()) {
            Student student = Student.builder()
                .firstName("2nd")
                .lastName("Year")
                .email("2ndyear@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("2ndYear!"))
                .role(Role.STUDENT)
                .mustChangePassword(false)
                .studentNumber("2001199804")
                .academicYear(2)
                .isEligible(true)
                .build();

            userRepository.save(student);
            System.out.println("[DataSeeder] Seeded default student account.");
        }

        if (userRepository.findByEmail("3rdyear@cs.hacettepe.edu.tr").isEmpty()) {
            Student student = Student.builder()
                .firstName("3rd")
                .lastName("Year")
                .email("3rdyear@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("3rdYear!"))
                .role(Role.STUDENT)
                .mustChangePassword(false)
                .studentNumber("2003199804")
                .academicYear(3)
                .isEligible(true)
                .build();

            userRepository.save(student);
            System.out.println("[DataSeeder] Seeded third-year student account.");
        }

        if (userRepository.findByEmail("firstyear@cs.hacettepe.edu.tr").isEmpty()) {
            Student firstYearStudent = Student.builder()
                .firstName("First")
                .lastName("Year")
                .email("firstyear@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("Test1234!"))
                .role(Role.STUDENT)
                .mustChangePassword(true)
                .studentNumber("2000000001")
                .academicYear(1)
                .build();

            userRepository.save(firstYearStudent);
            System.out.println("[DataSeeder] Seeded first-year student account.");
        }

        if (userRepository.findByEmail("2ndyear-intern@cs.hacettepe.edu.tr").isEmpty()) {
            Student student = Student.builder()
                .firstName("2nd Year")
                .lastName("Intern")
                .email("2ndyear-intern@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("2ndYearIntern!"))
                .role(Role.STUDENT)
                .mustChangePassword(false)
                .studentNumber("2201999990")
                .academicYear(2)
                .isEligible(true)
                .build();

            userRepository.save(student);
            System.out.println("[DataSeeder] Seeded 2ndyear-intern student account.");
        }

        if (userRepository.findByEmail("advisor@cs.hacettepe.edu.tr").isEmpty()) {
            Advisor advisor = Advisor.builder()
                .firstName("Advisor")
                .lastName("Account")
                .email("advisor@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("Advisor123!"))
                .role(Role.ADVISOR)
                .mustChangePassword(true)
                .build();

            userRepository.save(advisor);
            System.out.println("[DataSeeder] Seeded default advisor account.");
        }

        if (userRepository.findByEmail("admin@cs.hacettepe.edu.tr").isEmpty()) {
            Admin admin = Admin.builder()
                .firstName("Admin")
                .lastName("Account")
                .email("admin@cs.hacettepe.edu.tr")
                .password(passwordEncoder.encode("Admin123!"))
                .role(Role.ADMIN)
                .mustChangePassword(true)
                .build();

            userRepository.save(admin);
            System.out.println("[DataSeeder] Seeded default admin account.");
        }

        studentRepository.findByEmail("g-freeman@cs.hacettepe.edu.tr").ifPresent(freeman -> {
            if (registrationRepository.findByStudent(freeman).isEmpty()) {
                InternshipRegistration activeReg = InternshipRegistration.builder()
                    .student(freeman)
                    .companyName("Black Mesa Research Facility")
                    .companyAddress("Sector C Test Labs, Black Mesa, New Mexico, USA")
                    .supervisorEmail("breen@blackmesa.gov")
                    .startDate(LocalDate.of(2025, 6, 2))
                    .endDate(LocalDate.of(2025, 8, 29))
                    .status(InternshipRegistrationStatus.ACTIVE)
                    .internshipType(InternshipType.BBM425)
                    .build();

                registrationRepository.save(activeReg);
                System.out.println("[DataSeeder] Seeded active internship registration for g-freeman.");
            }
        });

        studentRepository.findByEmail("2ndyear-intern@cs.hacettepe.edu.tr").ifPresent(intern -> {
            if (registrationRepository.findByStudent(intern).isEmpty()) {
                InternshipRegistration activeReg = InternshipRegistration.builder()
                    .student(intern)
                    .companyName("Aperture Science Laboratories")
                    .companyAddress("Upper Michigan, USA")
                    .supervisorEmail("cave.johnson@aperture.science")
                    .startDate(LocalDate.of(2025, 6, 2))
                    .endDate(LocalDate.of(2025, 8, 29))
                    .status(InternshipRegistrationStatus.ACTIVE)
                    .internshipType(InternshipType.BBM325)
                    .build();

                registrationRepository.save(activeReg);
                System.out.println("[DataSeeder] Seeded active internship registration for 2ndyear-intern.");
            }
        });

        advisorRepository.findByEmail("advisor@cs.hacettepe.edu.tr").ifPresent(iroh -> {
            for (String studentEmail : List.of("g-freeman@cs.hacettepe.edu.tr", "3rdyear@cs.hacettepe.edu.tr", "2ndyear-intern@cs.hacettepe.edu.tr")) {
                studentRepository.findByEmail(studentEmail).ifPresent(student -> {
                    if (student.getAdvisor() == null) {
                        student.setAdvisor(iroh);
                        studentRepository.save(student);
                        System.out.println("[DataSeeder] Wired advisor iroh to student " + studentEmail);
                    }
                });
            }
        });
    }
}
