package com.recarga.RecargaCredencial.service;

import com.recarga.RecargaCredencial.dto.integration.CountryDashboardResponse;

public interface CountryDashboardService {
    CountryDashboardResponse buildDashboard(String countryName);
}
