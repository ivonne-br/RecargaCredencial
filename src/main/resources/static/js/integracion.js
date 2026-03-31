const form = document.getElementById("country-form");
const countryInput = document.getElementById("country-input");
const feedback = document.getElementById("country-feedback");
const dashboardPanel = document.getElementById("dashboard-panel");
const countryTitle = document.getElementById("country-title");
const countryFlag = document.getElementById("country-flag");
const countryGrid = document.getElementById("country-grid");
const weatherGrid = document.getElementById("weather-grid");
const currencyGrid = document.getElementById("currency-grid");
const footballList = document.getElementById("football-list");
const mapFrame = document.getElementById("map-frame");
const mapLinks = document.getElementById("map-links");
const apiBadge = document.getElementById("api-badge");

const renderDetails = (container, items) => {
    container.innerHTML = items.map(({ label, value }) => `
        <article class="detail-item">
            <span class="detail-label">${label}</span>
            <strong class="detail-value">${value}</strong>
        </article>
    `).join("");
};

const setFeedback = (message, state = "") => {
    feedback.textContent = message;
    feedback.className = "form-feedback mt-3";
    if (state) {
        feedback.classList.add(state === "error" ? "is-error" : "is-success");
    }
};

const formatNumber = (value) => new Intl.NumberFormat("es-MX").format(value);
const formatMoney = (value, currency) => new Intl.NumberFormat("es-MX", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);

const mapUrl = (latitude, longitude) => {
    const delta = 4;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${longitude - delta}%2C${latitude - delta}%2C${longitude + delta}%2C${latitude + delta}&layer=mapnik&marker=${latitude}%2C${longitude}`;
};

const loadDashboard = async (country) => {
    const response = await fetch(`/api/integracion/pais/${encodeURIComponent(country)}`);
    if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || `Error ${response.status}`);
    }
    return response.json();
};

const renderTeams = (teams) => {
    if (!teams.length) {
        footballList.innerHTML = '<div class="empty-state">No se encontraron equipos para este pais.</div>';
        return;
    }

    footballList.innerHTML = teams.map((team) => `
        <article class="integration-team-card">
            <div class="integration-team-head">
                ${team.badgeUrl ? `<img src="${team.badgeUrl}" alt="Escudo de ${team.name}" class="integration-team-badge">` : ""}
                <div>
                    <h3 class="h6 mb-1">${team.name}</h3>
                    <p class="text-secondary mb-0">${team.league || "Liga no disponible"}</p>
                </div>
            </div>
            <p class="mb-2"><strong>Estadio:</strong> ${team.stadium || "Sin dato"}</p>
            <p class="mb-0 text-secondary">${team.description}</p>
        </article>
    `).join("");
};

form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const country = countryInput.value.trim();
    if (!country) {
        setFeedback("Escribe un pais antes de consultar.", "error");
        return;
    }

    setFeedback("Consultando backend y APIs externas...");
    try {
        const data = await loadDashboard(country);

        dashboardPanel.classList.remove("d-none");
        countryTitle.textContent = `${data.country.commonName} · ${data.country.officialName}`;
        countryFlag.src = data.country.flagUrl;
        countryFlag.classList.toggle("d-none", !data.country.flagUrl);

        renderDetails(countryGrid, [
            { label: "Capital", value: data.country.capital },
            { label: "Region", value: data.country.region },
            { label: "Subregion", value: data.country.subregion },
            { label: "Poblacion", value: formatNumber(data.country.population) },
            { label: "Area km²", value: formatNumber(Math.round(data.country.area)) },
            { label: "Coordenadas", value: `${data.country.latitude}, ${data.country.longitude}` }
        ]);

        renderDetails(weatherGrid, [
            { label: "Temperatura", value: `${data.weather.temperature} °C` },
            { label: "Humedad", value: `${data.weather.relativeHumidity} %` },
            { label: "Codigo", value: String(data.weather.weatherCode) },
            { label: "Descripcion", value: data.weather.description },
            { label: "Lluvia", value: data.weather.raining ? "Si" : "No" }
        ]);

        renderDetails(currencyGrid, [
            { label: "Moneda local", value: data.economy.localCurrencyCode },
            { label: "1 BTC en USD", value: formatMoney(data.economy.bitcoinInUsd, "USD") },
            { label: `1 BTC en ${data.economy.localCurrencyCode}`, value: formatMoney(data.economy.bitcoinInLocalCurrency, data.economy.localCurrencyCode) },
            { label: "Nota", value: data.economy.note }
        ]);

        mapLinks.innerHTML = `
            <a class="btn btn-outline-dark btn-sm" href="${data.country.openStreetMapsUrl}" target="_blank" rel="noreferrer">OpenStreetMap</a>
            <a class="btn btn-outline-secondary btn-sm" href="${data.country.googleMapsUrl}" target="_blank" rel="noreferrer">Google Maps</a>
        `;
        mapFrame.src = mapUrl(data.country.latitude, data.country.longitude);
        apiBadge.textContent = `${data.apisUsed.length} APIs`;
        renderTeams(data.footballTeams);
        setFeedback(`Consulta completada con ${data.apisUsed.join(", ")}.`, "success");
    } catch (error) {
        dashboardPanel.classList.add("d-none");
        setFeedback(`No fue posible construir el tablero: ${error.message}`, "error");
    }
});
