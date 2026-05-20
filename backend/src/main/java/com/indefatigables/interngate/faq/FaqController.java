package com.indefatigables.interngate.faq;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
public class FaqController {

    private final FaqService faqService;

    @GetMapping("/faq")
    public List<FaqEntryResponseDTO> getFaqEntries() {
        return faqService.getFaqEntries();
    }

    @PostMapping("/faq")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public FaqEntryResponseDTO createFaqEntry(@Valid @RequestBody FaqEntryRequestDTO request) {
        return faqService.createFaqEntry(request);
    }

    @PutMapping("/faq/{id}")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public FaqEntryResponseDTO updateFaqEntry(@PathVariable Long id, @Valid @RequestBody FaqEntryRequestDTO request) {
        return faqService.updateFaqEntry(id, request);
    }

    @DeleteMapping("/faq/{id}")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public void deleteFaqEntry(@PathVariable Long id) {
        faqService.deleteFaqEntry(id);
    }

    @GetMapping("/announcements")
    public List<AnnouncementResponseDTO> getAnnouncements() {
        return faqService.getAnnouncements();
    }

    @PostMapping("/announcements")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public AnnouncementResponseDTO createAnnouncement(@Valid @RequestBody AnnouncementRequestDTO request) {
        return faqService.createAnnouncement(request);
    }

    @PutMapping("/announcements/{id}")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public AnnouncementResponseDTO updateAnnouncement(@PathVariable Long id, @Valid @RequestBody AnnouncementRequestDTO request) {
        return faqService.updateAnnouncement(id, request);
    }

    @DeleteMapping("/announcements/{id}")
    @PreAuthorize("hasAnyRole('COORDINATOR','ADMIN')")
    public void deleteAnnouncement(@PathVariable Long id) {
        faqService.deleteAnnouncement(id);
    }
}
