package com.recarga.RecargaCredencial.dto.integration;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record SportsDbApiResponse(List<FootballTeamApiResponse> teams) {
}
