package com.indefatigables.interngate.faq;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface FaqEntryRepository extends JpaRepository<FaqEntry, Long> {

    List<FaqEntry> findAllByOrderByDisplayOrderAscIdAsc();

    @Query("select coalesce(max(f.displayOrder), 0) from FaqEntry f")
    int findMaxDisplayOrder();
}
