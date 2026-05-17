package com.indefatigables.interngate.internship.registration;

import com.indefatigables.interngate.bilsis.BilsisRosterEntryRepository;
import com.indefatigables.interngate.user.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class StatisticsService {

    private final InternshipRegistrationRepository registrationRepository;
    private final StudentRepository studentRepository;
    private final BilsisRosterEntryRepository rosterRepository;

    @Transactional(readOnly = true)
    public StatisticsDTO getStatistics() {
        Map<String, Long> byStatus = new HashMap<>();
        for (InternshipRegistrationStatus s : InternshipRegistrationStatus.values()) {
            byStatus.put(s.name(), 0L);
        }
        for (var row : registrationRepository.countGroupedByStatus()) {
            byStatus.put(row.getStatus().name(), row.getCount());
        }

        Map<String, Long> byCourseType = new HashMap<>();
        for (InternshipType t : InternshipType.values()) {
            byCourseType.put(t.name(), 0L);
        }
        for (var row : registrationRepository.countGroupedByCourseType()) {
            byCourseType.put(row.getCourseType().name(), row.getCount());
        }

        long eligibleY2 = studentRepository.countByIsEligibleTrueAndAcademicYear(2);
        long eligibleY3 = studentRepository.countByIsEligibleTrueAndAcademicYear(3);
        long eligibleTotal = studentRepository.countByIsEligibleTrue();

        long rosterBbm325 = rosterRepository.countByCourseTypeAndBilsisImport_ActiveTrue(InternshipType.BBM325);
        long rosterBbm425 = rosterRepository.countByCourseTypeAndBilsisImport_ActiveTrue(InternshipType.BBM425);

        return new StatisticsDTO(
            byStatus,
            byCourseType,
            new StatisticsDTO.EligibleCounts(eligibleY2, eligibleY3, eligibleTotal),
            new StatisticsDTO.RosterCounts(rosterBbm325, rosterBbm425),
            studentRepository.count(),
            registrationRepository.count()
        );
    }
}
