console.log("Credencial.");

const normalizeValue = (value) => {
    if (value === null || value === undefined) {
        return "";
    }
    if (typeof value === "string") {
        const tIndex = value.indexOf("T");
        if (tIndex > 0) {
            return value.substring(0, tIndex);
        }
        return value;
    }
    if (typeof value === "object") {
        return JSON.stringify(value);
    }
    return String(value);
};

const flattenEntries = (data, prefix = "") => {
    const entries = [];
    Object.entries(data ?? {}).forEach(([key, value]) => {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        if (value && typeof value === "object" && !Array.isArray(value)) {
            entries.push(...flattenEntries(value, fullKey));
        } else {
            entries.push([fullKey, value]);
        }
    });
    return entries;
};

const displayLabelForKey = (key) => {
    if (key.startsWith("alumno.")) {
        return key.substring("alumno.".length);
    }
    return key;
};

const renderKeyValues = (data) => {
    const container = document.getElementById("result");
    container.innerHTML = "";

    const entries = flattenEntries(data);
    if (entries.length === 0) {
        container.innerHTML = '<div class="col-12 text-center"><p>Sin datos.</p></div>';
        return;
    }

    const orderedKeys = entries.map(([key]) => key).sort();
    const seenLabels = new Set();

    orderedKeys.forEach((key) => {
        const value = entries.find(([entryKey]) => entryKey === key)?.[1];
        const label = document.createElement("div");
        label.className = "col-6 text-center";
        const displayLabel = displayLabelForKey(key);
        if (seenLabels.has(displayLabel)) {
            return;
        }
        seenLabels.add(displayLabel);
        label.innerHTML = `<p>${displayLabel}</p>`;

        const val = document.createElement("div");
        val.className = "col-6 text-center";
        const printable = normalizeValue(value);
        val.innerHTML = `<p>${printable}</p>`;

        container.appendChild(label);
        container.appendChild(val);
    });
};

const fetchCredencial = () => {
    const parametro = document.getElementById("terminal").value.trim();
    if (!parametro) {
        alert("Indica la matrícula de la credencial.");
        return;
    }

    const url = `/credencial/${encodeURIComponent(parametro)}`;

    fetch(url, {method: "GET"})
        .then((response) => {
            if (!response.ok) {
                throw new Error(`Error ${response.status}: No se encontró la credencial`);
            }
            return response.json();
        })
        .then((myJson) => {
            console.log(myJson);

            const element = document.getElementById("table");
            element.style.display = "block";

            renderKeyValues(myJson);
        })
        .catch((err) => {
            console.log(err);

            const element = document.getElementById("table");
            element.style.display = "none";

            alert("No se pudo obtener la información de la credencial.");
        });
};

document.getElementById("search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    fetchCredencial();
});
