package com.recarga.RecargaCredencial.service.impl;

import com.recarga.RecargaCredencial.dto.integration.CountryDashboardResponse;
import com.recarga.RecargaCredencial.dto.integration.CurrencySummary;
import com.recarga.RecargaCredencial.dto.integration.FootballTeamSummary;
import com.recarga.RecargaCredencial.dto.integration.OpenMeteoApiResponse;
import com.recarga.RecargaCredencial.dto.integration.RestCountryApiResponse;
import com.recarga.RecargaCredencial.dto.integration.SecuritySummary;
import com.recarga.RecargaCredencial.dto.integration.SportsDbApiResponse;
import com.recarga.RecargaCredencial.mapper.integration.CountryDashboardMapper;
import com.recarga.RecargaCredencial.service.CountryDashboardService;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@Service
public class CountryDashboardServiceImpl implements CountryDashboardService {

    private static final List<String> APIS_USED = List.of(
            "REST Countries",
            "Open-Meteo",
            "CoinGecko",
            "TheSportsDB"
    );

    private final RestClient restClient;
    private final CountryDashboardMapper countryDashboardMapper;

    public CountryDashboardServiceImpl(RestClient.Builder restClientBuilder, CountryDashboardMapper countryDashboardMapper) {
        this.restClient = restClientBuilder.build();
        this.countryDashboardMapper = countryDashboardMapper;
    }

    @Override
    public CountryDashboardResponse buildDashboard(String countryName) {
        RestCountryApiResponse country = fetchCountry(countryName.trim());
        var countrySummary = countryDashboardMapper.toCountrySummary(country);
        if (countrySummary.latitude() == 0D && countrySummary.longitude() == 0D) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "REST Countries no devolvio coordenadas utilizables.");
        }

        OpenMeteoApiResponse weather = fetchWeather(countrySummary.latitude(), countrySummary.longitude());
        String localCurrencyCode = countryDashboardMapper.resolveCurrencyCode(fetchCurrencies(countryName.trim()));
        CurrencySummary economy = countryDashboardMapper.toCurrencySummary(localCurrencyCode, fetchCoinGecko(localCurrencyCode));
        List<FootballTeamSummary> teams = countryDashboardMapper.toFootballTeams(fetchSports(countrySummary.commonName()).teams());
        SecuritySummary securitySummary = countryDashboardMapper.toSecuritySummary();

        return countryDashboardMapper.toDashboardResponse(
                countrySummary,
                countryDashboardMapper.toWeatherSummary(weather),
                economy,
                teams,
                securitySummary,
                APIS_USED
        );
    }

    private RestCountryApiResponse fetchCountry(String countryName) {
        RestCountryApiResponse[] response = restClient.get()
                .uri("https://restcountries.com/v3.1/name/{country}?fullText=true", countryName)
                .retrieve()
                .body(RestCountryApiResponse[].class);

        if (response == null || response.length == 0 || response[0] == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No se encontro informacion para el pais solicitado.");
        }
        return response[0];
    }

    private Map<String, Object> fetchCurrencies(String countryName) {
        List<Map<String, Map<String, Object>>> response = restClient.get()
                .uri("https://restcountries.com/v3.1/name/{country}?fullText=true&fields=currencies", countryName)
                .retrieve()
                .body(new ParameterizedTypeReference<List<Map<String, Map<String, Object>>>>() {});

        if (response == null || response.isEmpty() || response.get(0) == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No se encontro informacion de moneda para el pais solicitado.");
        }

        Map<String, Object> currencies = response.get(0).get("currencies");

        if (currencies == null || currencies.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "REST Countries no devolvio la moneda local.");
        }
        return currencies;
    }

    private OpenMeteoApiResponse fetchWeather(double latitude, double longitude) {
        OpenMeteoApiResponse response = restClient.get()
                .uri("https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,relative_humidity_2m,weather_code", latitude, longitude)
                .retrieve()
                .body(OpenMeteoApiResponse.class);

        if (response == null || response.current() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "Open-Meteo no devolvio datos actuales.");
        }
        return response;
    }

    private Map<String, Map<String, Double>> fetchCoinGecko(String localCurrencyCode) {
        Map<String, Map<String, Double>> response = restClient.get()
                .uri("https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd,{currency}", localCurrencyCode.toLowerCase())
                .retrieve()
                .body(new ParameterizedTypeReference<Map<String, Map<String, Double>>>() {});

        if (response == null || !response.containsKey("bitcoin")) {
            throw new ResponseStatusException(HttpStatus.BAD_GATEWAY, "CoinGecko no devolvio cotizaciones.");
        }
        return response;
    }

    private SportsDbApiResponse fetchSports(String countryName) {
        SportsDbApiResponse response = restClient.get()
                .uri("https://www.thesportsdb.com/api/v1/json/3/search_all_teams.php?s=Soccer&c={country}", countryName)
                .retrieve()
                .body(SportsDbApiResponse.class);

        return response != null ? response : new SportsDbApiResponse(List.of());
    }
}
