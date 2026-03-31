const resultPanel = document.getElementById("result-panel");
const resultContainer = document.getElementById("result");
const searchFeedback = document.getElementById("search-feedback");
const createFeedback = document.getElementById("create-feedback");
const searchActions = document.getElementById("search-actions");
const goToCredencial = document.getElementById("go-to-credencial");
const alumnoCreateModalElement = document.getElementById("alumno-create-modal");
const alumnoCreateModal = alumnoCreateModalElement ? bootstrap.Modal.getOrCreateInstance(alumnoCreateModalElement) : null;
const showAllButton = document.getElementById("show-all-button");
const editIdInput = document.getElementById("edit-id");
const saveButton = document.getElementById("save-button");
const modalTitle = document.getElementById("alumno-create-modal-label");
const editButton = document.getElementById("edit-button");
const deleteButton = document.getElementById("delete-button");
let currentAlumnos = [];

const alumnoLabelMap = {
    matricula: "Matricula",
    nombre: "Nombre",
    correoInstitucional: "Correo institucional",
    licenciatura: "Licenciatura"
};

const normalizeValue = (value) => {
    if (value === null || value === undefined || value === "") {
        return "Sin dato";
    }
    if (typeof value === "string") {
        const tIndex = value.indexOf("T");
        return tIndex > 0 ? value.substring(0, tIndex) : value;
    }
    return String(value);
};

const setFeedback = (element, message, type = "muted") => {
    element.textContent = message;
    element.className = "form-feedback";
    if (!message) {
        return;
    }
    element.classList.add(`is-${type}`);
};

const resetFormState = () => {
    editIdInput.value = "";
    document.getElementById("create-form").reset();
    setFeedback(createFeedback, "", "muted");
    modalTitle.textContent = "Agregar alumno";
    saveButton.textContent = "Guardar alumno";
    document.getElementById("create-matricula").readOnly = false;
};

const showResult = (data, titleMap) => {
    currentAlumnos = [data];
    resultContainer.innerHTML = "";
    const entries = Object.entries(data ?? {});
    if (entries.length === 0) {
        resultPanel.classList.remove("d-none");
        resultContainer.innerHTML = '<div class="empty-state">Sin datos para mostrar.</div>';
        return;
    }

    const preferredOrder = ["matricula", "nombre", "correoInstitucional", "licenciatura"];
    const orderedKeys = [
        ...preferredOrder.filter((key) => key in (data ?? {})),
        ...entries.map(([key]) => key).filter((key) => !preferredOrder.includes(key)).sort()
    ];

    orderedKeys.forEach((key) => {
        const item = document.createElement("div");
        item.className = "detail-item";
        item.innerHTML = `
            <span class="detail-label">${titleMap[key] ?? key}</span>
            <strong class="detail-value">${normalizeValue(data[key])}</strong>
        `;
        resultContainer.appendChild(item);
    });

    resultPanel.classList.remove("d-none");
};

const showList = (items, titleMap) => {
    currentAlumnos = items;
    resultContainer.innerHTML = "";
    if (!items.length) {
        resultPanel.classList.remove("d-none");
        resultContainer.innerHTML = '<div class="empty-state">No hay registros para mostrar.</div>';
        return;
    }

    items.forEach((itemData) => {
        const card = document.createElement("article");
        card.className = "stack-item";
        const entries = Object.entries(itemData ?? {});
        entries.forEach(([key, value]) => {
            const block = document.createElement("div");
            block.innerHTML = `
                <span class="detail-label">${titleMap[key] ?? key}</span>
                <strong class="detail-value">${normalizeValue(value)}</strong>
            `;
            card.appendChild(block);
        });
        resultContainer.appendChild(card);
    });

    resultPanel.classList.remove("d-none");
};

const hideResult = () => {
    resultPanel.classList.add("d-none");
    resultContainer.innerHTML = "";
};

const updateCredencialLink = (matricula) => {
    if (!matricula) {
        searchActions.classList.add("d-none");
        goToCredencial.href = "./credencial.html";
        return;
    }
    goToCredencial.href = `./credencial.html?matricula=${encodeURIComponent(matricula)}`;
    searchActions.classList.remove("d-none");
};

const fillAlumnoForm = (data) => {
    document.getElementById("create-matricula").value = data.matricula ?? "";
    document.getElementById("create-nombre").value = data.nombre ?? "";
    document.getElementById("create-correo").value = data.correoInstitucional ?? "";
    document.getElementById("create-licenciatura").value = data.licenciatura ?? "";
};

const fetchAlumno = async (matricula) => {
    const response = await fetch(`/alumno/${encodeURIComponent(matricula)}`, {method: "GET"});
    if (!response.ok) {
        throw new Error("ALUMNO_NOT_FOUND");
    }
    return response.json();
};

const fetchAllAlumnos = async () => {
    const response = await fetch("/alumno", {method: "GET"});
    if (!response.ok) {
        throw new Error("ALUMNO_LIST_ERROR");
    }
    return response.json();
};

const updateAlumno = async (matricula, payload) => {
    const response = await fetch(`/alumno/${encodeURIComponent(matricula)}`, {
        method: "PUT",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(payload)
    });
    if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "UPDATE_FAILED");
    }
    return response.text();
};

document.getElementById("search-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const matricula = document.getElementById("terminal").value.trim();
    if (!matricula) {
        setFeedback(searchFeedback, "Indica una matricula para buscar.", "error");
        hideResult();
        updateCredencialLink("");
        return;
    }

    setFeedback(searchFeedback, "Buscando alumno...", "muted");
    try {
        const alumno = await fetchAlumno(matricula);
        showResult(alumno, alumnoLabelMap);
        fillAlumnoForm(alumno);
        updateCredencialLink(alumno.matricula);
        setFeedback(searchFeedback, "Alumno encontrado.", "success");
    } catch (error) {
        hideResult();
        updateCredencialLink("");
        setFeedback(searchFeedback, "No se encontro un alumno con esa matricula.", "error");
    }
});

showAllButton.addEventListener("click", async () => {
    setFeedback(searchFeedback, "Obteniendo alumnos...", "muted");
    updateCredencialLink("");
    try {
        const alumnos = await fetchAllAlumnos();
        showList(alumnos, alumnoLabelMap);
        setFeedback(searchFeedback, "Alumnos obtenidos correctamente.", "success");
    } catch (error) {
        hideResult();
        setFeedback(searchFeedback, "No se pudieron obtener los alumnos.", "error");
    }
});

document.getElementById("create-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const editId = editIdInput.value.trim();
    const payload = {
        matricula: document.getElementById("create-matricula").value.trim(),
        nombre: document.getElementById("create-nombre").value.trim(),
        correoInstitucional: document.getElementById("create-correo").value.trim(),
        licenciatura: document.getElementById("create-licenciatura").value.trim()
    };

    if (!payload.matricula || !payload.nombre || !payload.correoInstitucional || !payload.licenciatura) {
        setFeedback(createFeedback, "Completa todos los campos para registrar el alumno.", "error");
        return;
    }

    setFeedback(createFeedback, "Guardando alumno...", "muted");
    try {
        if (editId) {
            await updateAlumno(editId, payload);
        } else {
            const response = await fetch("/alumno", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify(payload)
            });
            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "CREATE_FAILED");
            }
        }

        const alumno = await fetchAlumno(payload.matricula);
        document.getElementById("terminal").value = alumno.matricula ?? payload.matricula;
        showResult(alumno, alumnoLabelMap);
        updateCredencialLink(alumno.matricula);
        setFeedback(createFeedback, editId ? "Alumno actualizado correctamente." : "Alumno registrado correctamente.", "success");
        setFeedback(searchFeedback, "Alumno listo para registrar su credencial.", "success");
        if (alumnoCreateModal) {
            alumnoCreateModal.hide();
        }
        resetFormState();
    } catch (error) {
        setFeedback(createFeedback, editId ? "No se pudo actualizar el alumno." : "No se pudo registrar el alumno. Revisa si la matricula o el correo ya existen.", "error");
    }
});

const loadAlumnoForEdit = async (matricula) => {
    const alumno = await fetchAlumno(matricula);
    editIdInput.value = alumno.matricula;
    document.getElementById("create-matricula").value = alumno.matricula ?? "";
    document.getElementById("create-nombre").value = alumno.nombre ?? "";
    document.getElementById("create-correo").value = alumno.correoInstitucional ?? "";
    document.getElementById("create-licenciatura").value = alumno.licenciatura ?? "";
    document.getElementById("create-matricula").readOnly = true;
    modalTitle.textContent = "Actualizar alumno";
    saveButton.textContent = "Actualizar alumno";
    alumnoCreateModal.show();
};

editButton.addEventListener("click", async () => {
    const matricula = document.getElementById("terminal").value.trim();
    if (!matricula) {
        setFeedback(searchFeedback, "Indica la matricula para editar.", "error");
        return;
    }
    try {
        await loadAlumnoForEdit(matricula);
        setFeedback(searchFeedback, "Alumno cargado para actualizar.", "success");
    } catch (error) {
        setFeedback(searchFeedback, "No se encontro un alumno con esa matricula.", "error");
    }
});

deleteButton.addEventListener("click", async () => {
    const matricula = document.getElementById("terminal").value.trim();
    if (!matricula) {
        setFeedback(searchFeedback, "Indica la matricula para eliminar.", "error");
        return;
    }
    const confirmed = window.confirm(`Eliminar alumno ${matricula}?`);
    if (!confirmed) {
        return;
    }
    const response = await fetch(`/alumno/${encodeURIComponent(matricula)}`, {method: "DELETE"});
    if (!response.ok) {
        setFeedback(searchFeedback, "No se pudo eliminar el alumno.", "error");
        return;
    }
    const alumnos = await fetchAllAlumnos().catch(() => []);
    showList(alumnos, alumnoLabelMap);
    updateCredencialLink("");
    setFeedback(searchFeedback, "Alumno eliminado correctamente.", "success");
});

alumnoCreateModalElement?.addEventListener("hidden.bs.modal", () => {
    resetFormState();
});
