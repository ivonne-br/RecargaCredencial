package com.recarga.RecargaCredencial.dto.integration;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record RestCountryApiResponse(
        Name name,
        List<String> capital,
        String region,
        String subregion,
        long population,
        double area,
        Flags flags,
        Maps maps,
        CapitalInfo capitalInfo,
        List<Double> latlng
) {
    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Name(String common, String official) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Flags(String png) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Maps(String googleMaps, String openStreetMaps) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record CapitalInfo(List<Double> latlng) {}
}
