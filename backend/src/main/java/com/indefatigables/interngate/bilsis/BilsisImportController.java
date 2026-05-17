package com.indefatigables.interngate.bilsis;

import com.indefatigables.interngate.internship.registration.InternshipType;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/coordinator/bilsis")
@RequiredArgsConstructor
@PreAuthorize("hasRole('COORDINATOR')")
public class BilsisImportController {

    private final BilsisImportService service;

    @GetMapping("/imports")
    public List<BilsisImportDTO.Summary> list() {
        return service.list();
    }

    @PostMapping("/imports")
    public BilsisImportDTO.ImportResult upload(
        @RequestParam("file") MultipartFile file,
        @RequestParam("label") String label,
        @RequestParam("courseType") InternshipType courseType,
        @AuthenticationPrincipal String email
    ) {
        return service.importFile(file, label, courseType, email);
    }

    @DeleteMapping("/imports/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
