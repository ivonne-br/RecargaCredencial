package com.recarga.RecargaCredencial.dto.integration;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties(ignoreUnknown = true)
public record FootballTeamApiResponse(
        String strTeam,
        String strLeague,
        String strStadium,
        String strBadge,
        String strDescriptionES,
        String strDescriptionEN
) {
}
