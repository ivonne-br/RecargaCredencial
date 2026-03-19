console.log("Alumno.");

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

const renderKeyValues = (data) => {
    const container = document.getElementById("result");
    container.innerHTML = "";

    const entries = Object.entries(data ?? {});
    if (entries.length === 0) {
        container.innerHTML = '<div class="col-12 text-center"><p>Sin datos.</p></div>';
        return;
    }

    const preferredOrder = ["matricula", "nombre", "correoInstitucional", "licenciatura"];
    const orderedKeys = [
        ...preferredOrder.filter((key) => key in (data ?? {})),
        ...entries.map(([key]) => key).filter((key) => !preferredOrder.includes(key)).sort()
    ];

    orderedKeys.forEach((key) => {
        const value = data[key];
        const label = document.createElement("div");
        label.className = "col-6 text-center";
        label.innerHTML = `<p>${key}</p>`;

        const val = document.createElement("div");
        val.className = "col-6 text-center";
        const printable = normalizeValue(value);
        val.innerHTML = `<p>${printable}</p>`;

        container.appendChild(label);
        container.appendChild(val);
    });
};

const fetchAlumno = () => {
    const parametro = document.getElementById("terminal").value.trim();
    if (!parametro) {
        alert("Indica la matrícula del alumno.");
        return;
    }

    const url = `/alumno/${encodeURIComponent(parametro)}`;

    fetch(url, {method: "GET"})
        .then((response) => {
            if (!response.ok) {
                throw new Error(`Error ${response.status}: No se encontró el alumno`);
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

            alert("No se pudo obtener la información del alumno.");
        });
};

document.getElementById("search-form").addEventListener("submit", (event) => {
    event.preventDefault();
    fetchAlumno();
});
