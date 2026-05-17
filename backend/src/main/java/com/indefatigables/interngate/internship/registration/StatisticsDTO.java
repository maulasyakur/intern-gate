package com.indefatigables.interngate.internship.registration;

import java.util.Map;

public record StatisticsDTO(
    Map<String, Long> registrationsByStatus,
    Map<String, Long> registrationsByCourseType,
    EligibleCounts eligibleStudentCounts,
    long totalStudents,
    long totalRegistrations
) {
    public record EligibleCounts(long bbm325, long bbm425, long total) {}
}
