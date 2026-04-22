package com.indefatigables.interngate.internship.registration;

public class InternshipRegistrationMapper {

    private InternshipRegistrationMapper() {
    }

    public static InternshipRegistrationResponseDTO toResponseDTO(InternshipRegistration registration) {
        return InternshipRegistrationResponseDTO.builder()
                .id(registration.getId())
                .companyName(registration.getCompanyName())
                .companyAddress(registration.getCompanyAddress())
                .supervisorEmail(registration.getSupervisorEmail())
                .startDate(registration.getStartDate())
                .endDate(registration.getEndDate())
                .status(registration.getStatus())
                .coordinatorFeedback(registration.getCoordinatorFeedback())
                .supervisorFeedback(registration.getSupervisorFeedback())
                .createdAt(registration.getCreatedAt())
                .updatedAt(registration.getUpdatedAt())
                .build();
    }
}