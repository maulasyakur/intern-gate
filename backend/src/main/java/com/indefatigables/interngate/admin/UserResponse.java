package com.indefatigables.interngate.admin;

import com.indefatigables.interngate.user.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    private Long id;
    private String firstName;
    private String lastName;
    private String email;
    private Role role;
    private LocalDateTime createdAt;
    private boolean mustChangePassword;
    
    // Student-specific fields
    private String studentNumber;
    private Integer academicYear;
    private Boolean isEligible;
    private Long advisorId;
}
