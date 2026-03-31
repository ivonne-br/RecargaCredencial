package com.recarga.RecargaCredencial.mapper.integration;

import com.recarga.RecargaCredencial.dto.integration.CountryDashboardResponse;
import com.recarga.RecargaCredencial.dto.integration.CountrySummary;
import com.recarga.RecargaCredencial.dto.integration.CurrencySummary;
import com.recarga.RecargaCredencial.dto.integration.FootballTeamApiResponse;
import com.recarga.RecargaCredencial.dto.integration.FootballTeamSummary;
import com.recarga.RecargaCredencial.dto.integration.OpenMeteoApiResponse;
import com.recarga.RecargaCredencial.dto.integration.RestCountryApiResponse;
import com.recarga.RecargaCredencial.dto.integration.SecuritySummary;
import com.recarga.RecargaCredencial.dto.integration.WeatherSummary;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.Iterator;
import java.util.List;
import java.util.Map;

@Component
public class CountryDashboardMapper {

    public CountrySummary toCountrySummary(RestCountryApiResponse source) {
        List<Double> coordinates = source.capitalInfo() != null && source.capitalInfo().latlng() != null && source.capitalInfo().latlng().size() >= 2
                ? source.capitalInfo().latlng()
                : source.latlng();

        return new CountrySummary(
                source.name() != null ? source.name().common() : "N/D",
                source.name() != null ? source.name().official() : "N/D",
                source.capital() != null && !source.capital().isEmpty() ? source.capital().get(0) : "Sin capital registrada",
                source.region(),
                source.subregion(),
                source.population(),
                source.area(),
                source.flags() != null ? source.flags().png() : "",
                source.maps() != null ? source.maps().googleMaps() : "",
                source.maps() != null ? source.maps().openStreetMaps() : "",
                coordinates != null && coordinates.size() >= 2 ? coordinates.get(0) : 0D,
                coordinates != null && coordinates.size() >= 2 ? coordinates.get(1) : 0D
        );
    }

    public WeatherSummary toWeatherSummary(OpenMeteoApiResponse source) {
        int code = source.current().weather_code();
        return new WeatherSummary(
                source.current().temperature_2m(),
                source.current().relative_humidity_2m(),
                code,
                isRainCode(code),
                describeWeather(code)
        );
    }

    public CurrencySummary toCurrencySummary(String currencyCode, Map<String, Map<String, Double>> prices) {
        Map<String, Double> bitcoin = prices.getOrDefault("bitcoin", Collections.emptyMap());
        return new CurrencySummary(
                currencyCode,
                bitcoin.getOrDefault("usd", 0D),
                bitcoin.getOrDefault(currencyCode.toLowerCase(), 0D),
                "Referencia economica: precio de 1 BTC en USD y en la moneda local del pais"
        );
    }

    public List<FootballTeamSummary> toFootballTeams(List<FootballTeamApiResponse> teams) {
        if (teams == null) {
            return List.of();
        }
        return teams.stream()
                .limit(6)
                .map(team -> new FootballTeamSummary(
                        team.strTeam(),
                        team.strLeague(),
                        team.strStadium(),
                        team.strBadge(),
                        shorten(team.strDescriptionES() != null && !team.strDescriptionES().isBlank() ? team.strDescriptionES() : team.strDescriptionEN())
                ))
                .toList();
    }

    public SecuritySummary toSecuritySummary() {
        return new SecuritySummary(
                "/login",
                List.of(
                        "adminrecarga / Admin123! -> ADMIN: consultar y modificar recursos locales",
                        "consulta / Consulta123! -> CONSULTA: solo lectura sobre recursos locales"
                ),
                "ADMIN puede POST, PUT y DELETE; CONSULTA solo GET sobre alumno, credencial, recarga y transaccion"
        );
    }

    public CountryDashboardResponse toDashboardResponse(
            CountrySummary country,
            WeatherSummary weather,
            CurrencySummary economy,
            List<FootballTeamSummary> footballTeams,
            SecuritySummary security,
            List<String> apisUsed
    ) {
        return new CountryDashboardResponse(country, weather, economy, footballTeams, security, apisUsed);
    }

    public String resolveCurrencyCode(Map<String, Object> currencies) {
        if (currencies == null || currencies.isEmpty()) {
            return "USD";
        }
        Iterator<String> iterator = currencies.keySet().iterator();
        return iterator.hasNext() ? iterator.next().toUpperCase() : "USD";
    }

    private boolean isRainCode(int code) {
        return (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || (code >= 95 && code <= 99);
    }

    private String describeWeather(int code) {
        return switch (code) {
            case 0 -> "Cielo despejado";
            case 1, 2, 3 -> "Parcialmente nublado";
            case 45, 48 -> "Niebla";
            case 51, 53, 55, 56, 57 -> "Llovizna";
            case 61, 63, 65, 66, 67, 80, 81, 82 -> "Lluvia";
            case 71, 73, 75, 77, 85, 86 -> "Nieve";
            case 95, 96, 99 -> "Tormenta";
            default -> "Condicion no catalogada";
        };
    }

    private String shorten(String text) {
        if (text == null || text.isBlank()) {
            return "Sin descripcion disponible.";
        }
        String normalized = text.replace("\r", " ").replace("\n", " ").trim();
        return normalized.length() > 220 ? normalized.substring(0, 217) + "..." : normalized;
    }
}
