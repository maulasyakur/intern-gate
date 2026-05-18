package com.indefatigables.interngate.bilsis;

import com.indefatigables.interngate.internship.registration.InternshipType;
import com.indefatigables.interngate.user.Advisor;
import com.indefatigables.interngate.user.AdvisorRepository;
import com.indefatigables.interngate.user.Role;
import com.indefatigables.interngate.user.Student;
import com.indefatigables.interngate.user.StudentRepository;
import lombok.RequiredArgsConstructor;
import org.dhatim.fastexcel.reader.ReadableWorkbook;
import org.dhatim.fastexcel.reader.Row;
import org.dhatim.fastexcel.reader.Sheet;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.text.Normalizer;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class BilsisImportService {

    private static final int COL_STUDENT_NUMBER = 0;
    private static final int COL_FIRST_NAME = 2;
    private static final int COL_LAST_NAME = 3;
    private static final int COL_ACADEMIC_YEAR = 6;
    private static final int COL_ADVISOR = 8;
    private static final int COL_EMAIL = 9;

    private static final List<String> HONORIFICS = List.of(
        "prof.dr.", "doç.dr.", "doc.dr.", "dr.", "öğr.gör.", "ogr.gor.", "prof.", "doç.", "doc."
    );

    private final BilsisImportRepository importRepository;
    private final BilsisRosterEntryRepository rosterRepository;
    private final StudentRepository studentRepository;
    private final AdvisorRepository advisorRepository;

    @Transactional(readOnly = true)
    public List<BilsisImportDTO.Summary> list() {
        return importRepository.findAllByOrderByImportedAtDesc().stream()
            .map(BilsisImportMapper::toSummary)
            .toList();
    }

    @Transactional
    public void delete(Long id) {
        BilsisImport entity = importRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Import not found"));
        rosterRepository.deleteByImportId(id);
        importRepository.delete(entity);
    }

    @Transactional
    public BilsisImportDTO.ImportResult importFile(
        MultipartFile file,
        String label,
        InternshipType courseType,
        String coordinatorEmail
    ) {
        if (file == null || file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File is required");
        }
        if (label == null || label.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Label is required");
        }

        String filename = Optional.ofNullable(file.getOriginalFilename()).orElse("").toLowerCase(Locale.ROOT);
        List<String[]> rows;
        try (InputStream in = file.getInputStream()) {
            if (filename.endsWith(".csv")) {
                rows = readCsv(in);
            } else if (filename.endsWith(".xlsx")) {
                rows = readXlsx(in);
            } else {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only .xlsx and .csv are supported");
            }
        } catch (IOException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Failed to read file: " + e.getMessage());
        }

        // Deactivate and clear the previous active roster for this course type before writing the new one.
        importRepository.findByCourseTypeAndActiveTrue(courseType).ifPresent(prev -> {
            rosterRepository.deleteByImportId(prev.getId());
            prev.setActive(false);
            importRepository.save(prev);
        });

        BilsisImport entity = BilsisImport.builder()
            .label(label)
            .courseType(courseType)
            .active(true)
            .matchedCount(0)
            .unmatchedCount(0)
            .importedAt(Instant.now())
            .importedByEmail(coordinatorEmail)
            .build();
        entity = importRepository.save(entity);

        List<BilsisImportDTO.PendingRegistrationRow> pending = new ArrayList<>();
        int studentsUpdated = 0;
        int rosterEntries = 0;
        int total = 0;
        Map<String, Advisor> advisorCache = new HashMap<>();
        int advisorsCreatedBefore = (int) advisorRepository.count();
        Instant importedAt = entity.getImportedAt();

        // Skip header row (row 0)
        for (int i = 1; i < rows.size(); i++) {
            String[] row = rows.get(i);
            if (isBlankRow(row)) continue;
            total++;

            String studentNumber = stripLeadingB(cell(row, COL_STUDENT_NUMBER));
            String firstName = cell(row, COL_FIRST_NAME);
            String lastName = cell(row, COL_LAST_NAME);
            String email = cell(row, COL_EMAIL);
            String academicYearRaw = cell(row, COL_ACADEMIC_YEAR);
            String advisorName = cell(row, COL_ADVISOR);

            if (studentNumber.isBlank()) {
                pending.add(new BilsisImportDTO.PendingRegistrationRow(
                    i + 1, studentNumber, email, "Student number missing"
                ));
                continue;
            }

            int year = 0;
            try {
                year = Integer.parseInt(academicYearRaw.trim());
            } catch (NumberFormatException ignored) {
                // leave 0 → roster entry stores 0
            }

            Advisor advisor = null;
            if (!advisorName.isBlank()) {
                advisor = resolveAdvisor(advisorName, advisorCache);
            }

            // Upsert roster entry keyed on (courseType, studentNumber)
            BilsisRosterEntry rosterEntry = rosterRepository
                .findByCourseTypeAndStudentNumber(courseType, studentNumber)
                .orElseGet(BilsisRosterEntry::new);
            rosterEntry.setStudentNumber(studentNumber);
            rosterEntry.setEmail(email);
            rosterEntry.setFirstName(firstName);
            rosterEntry.setLastName(lastName);
            rosterEntry.setAcademicYear(year);
            rosterEntry.setCourseType(courseType);
            rosterEntry.setAdvisor(advisor);
            rosterEntry.setBilsisImport(entity);
            rosterEntry.setImportedAt(importedAt);
            rosterRepository.save(rosterEntry);
            rosterEntries++;

            // If a Student account already exists, mirror academicYear + advisor onto it.
            Optional<Student> studentOpt = studentRepository.findByStudentNumber(studentNumber);
            if (studentOpt.isEmpty() && !email.isBlank()) {
                studentOpt = studentRepository.findByEmailIgnoreCase(email);
            }
            if (studentOpt.isPresent()) {
                Student student = studentOpt.get();
                if (year > 0 && year < 10) student.setAcademicYear(year);
                if (advisor != null) student.setAdvisor(advisor);
                studentRepository.save(student);
                studentsUpdated++;
            } else {
                pending.add(new BilsisImportDTO.PendingRegistrationRow(
                    i + 1, studentNumber, email, "Awaiting student self-registration"
                ));
            }
        }

        int advisorsCreated = (int) advisorRepository.count() - advisorsCreatedBefore;

        entity.setMatchedCount(studentsUpdated);
        entity.setUnmatchedCount(pending.size());
        importRepository.save(entity);

        return new BilsisImportDTO.ImportResult(
            entity.getId(),
            entity.getLabel(),
            entity.getCourseType(),
            total,
            rosterEntries,
            studentsUpdated,
            pending.size(),
            advisorsCreated,
            pending
        );
    }

    private Advisor resolveAdvisor(String rawName, Map<String, Advisor> cache) {
        String normalized = stripHonorifics(rawName).trim().replaceAll("\\s+", " ");
        if (normalized.isBlank()) return null;
        if (cache.containsKey(normalized)) return cache.get(normalized);

        String[] tokens = normalized.split(" ");
        String lastName;
        String firstName;
        if (tokens.length == 1) {
            firstName = tokens[0];
            lastName = "";
        } else {
            lastName = tokens[tokens.length - 1];
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < tokens.length - 1; i++) {
                if (i > 0) sb.append(' ');
                sb.append(tokens[i]);
            }
            firstName = sb.toString();
        }

        Optional<Advisor> existing = advisorRepository.findByFullNameIgnoreCase(firstName, lastName);
        if (existing.isPresent()) {
            cache.put(normalized, existing.get());
            return existing.get();
        }

        String email = generateAdvisorEmail(firstName, lastName);
        Advisor advisor = Advisor.builder()
            .firstName(toTitleCase(firstName))
            .lastName(toTitleCase(lastName))
            .email(email)
            .password(null)
            .role(Role.ADVISOR)
            .mustChangePassword(true)
            .build();
        Advisor saved = advisorRepository.save(advisor);
        cache.put(normalized, saved);
        return saved;
    }

    private String stripHonorifics(String name) {
        String result = name.trim();
        boolean changed = true;
        while (changed) {
            changed = false;
            String lower = result.toLowerCase(Locale.ROOT);
            for (String h : HONORIFICS) {
                if (lower.startsWith(h)) {
                    result = result.substring(h.length()).trim();
                    changed = true;
                    break;
                }
            }
        }
        return result;
    }

    private String generateAdvisorEmail(String firstName, String lastName) {
        String base = (slugify(firstName) + "." + slugify(lastName)).replaceAll("\\.+", ".").replaceAll("(^\\.|\\.$)", "");
        if (base.isBlank()) base = "advisor";
        String candidate = base + "@cs.hacettepe.edu.tr";
        int suffix = 2;
        while (advisorRepository.existsByEmail(candidate)) {
            candidate = base + suffix + "@cs.hacettepe.edu.tr";
            suffix++;
        }
        return candidate;
    }

    private String slugify(String s) {
        String n = Normalizer.normalize(s, Normalizer.Form.NFD)
            .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
            .toLowerCase(Locale.ROOT)
            .replace('ı', 'i')
            .replace('ş', 's')
            .replace('ğ', 'g')
            .replace('ü', 'u')
            .replace('ö', 'o')
            .replace('ç', 'c');
        return n.replaceAll("[^a-z0-9]+", "");
    }

    private String toTitleCase(String s) {
        if (s == null || s.isBlank()) return s;
        // Strip U+0307 (COMBINING DOT ABOVE) that Locale.ROOT inserts when lowercasing Turkish İ — it makes
        // Postgres LOWER() comparisons miss on subsequent imports and creates duplicate advisor rows.
        String[] parts = s.toLowerCase(Locale.ROOT).replace("̇", "").split(" ");
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < parts.length; i++) {
            if (i > 0) out.append(' ');
            String p = parts[i];
            if (!p.isEmpty()) {
                out.append(Character.toUpperCase(p.charAt(0))).append(p.substring(1));
            }
        }
        return out.toString();
    }

    private String cell(String[] row, int idx) {
        if (idx >= row.length || row[idx] == null) return "";
        return row[idx].trim();
    }

    private String stripLeadingB(String studentNumber) {
        if (studentNumber.length() > 1 && Character.toUpperCase(studentNumber.charAt(0)) == 'B') {
            return studentNumber.substring(1);
        }
        return studentNumber;
    }

    private boolean isBlankRow(String[] row) {
        for (String c : row) {
            if (c != null && !c.trim().isEmpty()) return false;
        }
        return true;
    }

    private List<String[]> readXlsx(InputStream in) throws IOException {
        List<String[]> out = new ArrayList<>();
        try (ReadableWorkbook wb = new ReadableWorkbook(in)) {
            Sheet sheet = wb.getFirstSheet();
            try (var stream = sheet.openStream()) {
                stream.forEach(row -> out.add(rowToArray(row)));
            }
        }
        return out;
    }

    private String[] rowToArray(Row row) {
        int size = row.getCellCount();
        String[] arr = new String[size];
        for (int i = 0; i < size; i++) {
            var cell = row.getCell(i);
            if (cell == null) {
                arr[i] = "";
                continue;
            }
            String raw = cell.getRawValue();
            if (raw == null) {
                arr[i] = "";
                continue;
            }
            // Excel stores student numbers as numerics → "2.220356136E9". Convert back to long form.
            if (raw.contains("E") || raw.contains("e")) {
                try {
                    double d = Double.parseDouble(raw);
                    if (d == Math.floor(d) && !Double.isInfinite(d)) {
                        arr[i] = Long.toString((long) d);
                        continue;
                    }
                } catch (NumberFormatException ignored) {
                    // fall through to raw
                }
            }
            // Strip trailing .0 from plain numeric integers
            if (raw.matches("-?\\d+\\.0+")) {
                arr[i] = raw.substring(0, raw.indexOf('.'));
            } else {
                arr[i] = raw;
            }
        }
        return arr;
    }

    private List<String[]> readCsv(InputStream in) throws IOException {
        List<String[]> out = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
            String line;
            while ((line = reader.readLine()) != null) {
                out.add(parseCsvLine(line));
            }
        }
        return out;
    }

    private String[] parseCsvLine(String line) {
        List<String> cells = new ArrayList<>();
        StringBuilder current = new StringBuilder();
        boolean inQuotes = false;
        for (int i = 0; i < line.length(); i++) {
            char c = line.charAt(i);
            if (c == '"') {
                if (inQuotes && i + 1 < line.length() && line.charAt(i + 1) == '"') {
                    current.append('"');
                    i++;
                } else {
                    inQuotes = !inQuotes;
                }
            } else if ((c == ',' || c == ';') && !inQuotes) {
                cells.add(current.toString());
                current.setLength(0);
            } else {
                current.append(c);
            }
        }
        cells.add(current.toString());
        return cells.toArray(new String[0]);
    }
}
