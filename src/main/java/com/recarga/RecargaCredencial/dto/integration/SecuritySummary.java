package com.recarga.RecargaCredencial.dto.integration;

import java.util.List;

public record SecuritySummary(
        String loginUrl,
        List<String> demoUsers,
        String authorizationRule
) {
}
