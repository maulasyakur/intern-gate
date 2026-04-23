package com.indefatigables.interngate.token;

import com.indefatigables.interngate.internship.registration.InternshipRegistrationStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;

@Data
@Builder
public class SupervisorRegistrationDetailsDTO {

    private Long id;
    private String studentFirstName;
    private String studentLastName;
    private String companyName;
    private String companyAddress;
    private LocalDate startDate;
    private LocalDate endDate;
    private InternshipRegistrationStatus status;
}
