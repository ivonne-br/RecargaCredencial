package com.recarga.RecargaCredencial.dto.integration;

public record WeatherSummary(
        double temperature,
        double relativeHumidity,
        int weatherCode,
        boolean raining,
        String description
) {
}
