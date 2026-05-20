package com.indefatigables.interngate.faq;

import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class FaqService {

    private final FaqEntryRepository faqEntryRepository;
    private final AnnouncementRepository announcementRepository;

    @Transactional(readOnly = true)
    public List<FaqEntryResponseDTO> getFaqEntries() {
        return faqEntryRepository.findAllByOrderByDisplayOrderAscIdAsc()
                .stream()
                .map(this::toFaqResponse)
                .toList();
    }

    @Transactional
    public FaqEntryResponseDTO createFaqEntry(FaqEntryRequestDTO request) {
        int displayOrder = request.displayOrder() != null
                ? request.displayOrder()
                : faqEntryRepository.findMaxDisplayOrder() + 1;

        FaqEntry entry = FaqEntry.builder()
                .question(request.question().trim())
                .answer(request.answer().trim())
                .displayOrder(displayOrder)
                .build();

        return toFaqResponse(faqEntryRepository.save(entry));
    }

    @Transactional
    public FaqEntryResponseDTO updateFaqEntry(Long id, FaqEntryRequestDTO request) {
        FaqEntry entry = faqEntryRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "FAQ entry not found"));

        entry.setQuestion(request.question().trim());
        entry.setAnswer(request.answer().trim());
        if (request.displayOrder() != null) {
            entry.setDisplayOrder(request.displayOrder());
        }

        return toFaqResponse(faqEntryRepository.save(entry));
    }

    @Transactional
    public void deleteFaqEntry(Long id) {
        if (!faqEntryRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "FAQ entry not found");
        }
        faqEntryRepository.deleteById(id);
    }

    @Transactional(readOnly = true)
    public List<AnnouncementResponseDTO> getAnnouncements() {
        return announcementRepository.findByExpiresAtIsNullOrExpiresAtAfterOrderByPublishedAtDesc(LocalDateTime.now())
                .stream()
                .map(this::toAnnouncementResponse)
                .toList();
    }

    @Transactional
    public AnnouncementResponseDTO createAnnouncement(AnnouncementRequestDTO request) {
        Announcement announcement = Announcement.builder()
                .title(request.title().trim())
                .body(request.body().trim())
                .publishedAt(LocalDateTime.now())
                .expiresAt(request.expiresAt())
                .build();

        return toAnnouncementResponse(announcementRepository.save(announcement));
    }

    @Transactional
    public AnnouncementResponseDTO updateAnnouncement(Long id, AnnouncementRequestDTO request) {
        Announcement announcement = announcementRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Announcement not found"));

        announcement.setTitle(request.title().trim());
        announcement.setBody(request.body().trim());
        announcement.setExpiresAt(request.expiresAt());

        return toAnnouncementResponse(announcementRepository.save(announcement));
    }

    @Transactional
    public void deleteAnnouncement(Long id) {
        if (!announcementRepository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Announcement not found");
        }
        announcementRepository.deleteById(id);
    }

    private FaqEntryResponseDTO toFaqResponse(FaqEntry entry) {
        return new FaqEntryResponseDTO(
                entry.getId(),
                entry.getQuestion(),
                entry.getAnswer(),
                entry.getDisplayOrder());
    }

    private AnnouncementResponseDTO toAnnouncementResponse(Announcement announcement) {
        return new AnnouncementResponseDTO(
                announcement.getId(),
                announcement.getTitle(),
                announcement.getBody(),
                announcement.getPublishedAt(),
                announcement.getExpiresAt());
    }
}
