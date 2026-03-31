package com.recarga.RecargaCredencial.dto.integration;

import java.util.List;

public record CountryDashboardResponse(
        CountrySummary country,
        WeatherSummary weather,
        CurrencySummary economy,
        List<FootballTeamSummary> footballTeams,
        SecuritySummary security,
        List<String> apisUsed
) {
}
