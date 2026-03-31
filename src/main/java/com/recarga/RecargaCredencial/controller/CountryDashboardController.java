package com.recarga.RecargaCredencial.controller;

import com.recarga.RecargaCredencial.dto.integration.CountryDashboardResponse;
import com.recarga.RecargaCredencial.service.CountryDashboardService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/integracion")
public class CountryDashboardController {

    private final CountryDashboardService countryDashboardService;

    public CountryDashboardController(CountryDashboardService countryDashboardService) {
        this.countryDashboardService = countryDashboardService;
    }

    @GetMapping("/pais/{country}")
    public CountryDashboardResponse getDashboard(@PathVariable String country) {
        return countryDashboardService.buildDashboard(country);
    }
}
