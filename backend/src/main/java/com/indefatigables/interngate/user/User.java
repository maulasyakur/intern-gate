package com.indefatigables.interngate.user;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Data // generates getters, setters, toString, equals, hashCode
@NoArgsConstructor // generates a no-args constructor such as User() {}
@AllArgsConstructor // generates an all-args constructor such as User(Long id, String firstName, String lastName, String email, String password, Role role, LocalDateTime createdAt) {}
@SuperBuilder // generates a builder pattern for the class and its subclasses meaning you can do User.builder().firstName("John").lastName("Doe").email("john.doe@example.com").build()
@Entity // marks this class as a JPA entity
@Table(name = "users")
@Inheritance(strategy = InheritanceType.JOINED)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String firstName;

    @Column(nullable = false)
    private String lastName;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = true)
    private String phoneNumber;

    @Column(nullable = true)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    @Column(nullable = false, columnDefinition = "boolean default false")
    @Builder.Default
    private boolean mustChangePassword = false;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;
}
