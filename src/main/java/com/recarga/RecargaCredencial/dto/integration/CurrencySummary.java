package com.recarga.RecargaCredencial.dto.integration;

public record CurrencySummary(
        String localCurrencyCode,
        double bitcoinInUsd,
        double bitcoinInLocalCurrency,
        String note
) {
}
