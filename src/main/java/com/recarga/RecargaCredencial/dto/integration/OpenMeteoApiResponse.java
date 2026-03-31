package com.recarga.RecargaCredencial.dto.integration;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record OpenMeteoApiResponse(Current current) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Current(
            double temperature_2m,
            double relative_humidity_2m,
            int weather_code
    ) {
    }
}
