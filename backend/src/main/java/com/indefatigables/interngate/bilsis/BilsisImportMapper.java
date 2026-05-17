package com.indefatigables.interngate.bilsis;

public final class BilsisImportMapper {

    private BilsisImportMapper() {}

    public static BilsisImportDTO.Summary toSummary(BilsisImport entity) {
        return new BilsisImportDTO.Summary(
            entity.getId(),
            entity.getLabel(),
            entity.getCourseType(),
            entity.isActive(),
            entity.getMatchedCount(),
            entity.getUnmatchedCount(),
            entity.getImportedAt(),
            entity.getImportedByEmail()
        );
    }
}
