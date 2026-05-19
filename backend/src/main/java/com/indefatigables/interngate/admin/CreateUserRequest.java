package com.indefatigables.interngate.admin;

import com.indefatigables.interngate.user.Role;
import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateUserRequest {
    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    @NotNull(message = "Role is required")
    private Role role;

    // Student-specific fields (optional, only if role = STUDENT)
    private String studentNumber;
    
    @Min(value = 1, message = "Academic year must be at least 1")
    @Max(value = 6, message = "Academic year cannot exceed 6")
    private Integer academicYear;
    
    private Boolean isEligible;
    
    private Long advisorId; // Optional: link student to advisor
}
