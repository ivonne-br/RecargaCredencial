package com.recarga.RecargaCredencial.dto.integration;

public record CountrySummary(
        String commonName,
        String officialName,
        String capital,
        String region,
        String subregion,
        long population,
        double area,
        String flagUrl,
        String googleMapsUrl,
        String openStreetMapsUrl,
        double latitude,
        double longitude
) {
}
