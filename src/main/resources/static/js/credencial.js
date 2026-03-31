const resultPanel = document.getElementById("result-panel");
const resultContainer = document.getElementById("result");
const searchFeedback = document.getElementById("search-feedback");
const verifyStatus = document.getElementById("verify-status");
const linkedAlumno = document.getElementById("linked-alumno");
const credencialCreateModalElement = document.getElementById("credencial-create-modal");
const credencialCreateModal = credencialCreateModalElement ? bootstrap.Modal.getOrCreateInstance(credencialCreateModalElement) : null;
const showAllButton = document.getElementById("show-all-button");
const editIdInput = document.getElementById("edit-id");
const saveButton = document.getElementById("save-button");
const modalTitle = document.getElementById("credencial-create-modal-label");
const editButton = document.getElementById("edit-button");
const deleteButton = document.getElementById("delete-button");
let currentCredenciales = [];

const credencialLabelMap = {
    matricula: "Matricula",
    fechaExpedicion: "Fecha de expedicion",
    fechaVencimiento: "Fecha de vencimiento",
    saldo: "Saldo",
    "alumno.nombre": "Alumno",
    "alumno.correoInstitucional": "Correo institucional",
    "alumno.licenciatura": "Licenciatura"
};

const normalizeValue = (value) => {
    if (value === null || value === undefined || value === "") {
        return "Sin dato";
    }
    if (typeof value === "string") {
        const tIndex = value.indexOf("T");
        return tIndex > 0 ? value.substring(0, tIndex) : value;
    }
    if (typeof value === "number") {
        return Number.isInteger(value) ? String(value) : value.toFixed(2);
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

const setLinkedAlumno = (alumno) => {
    if (!alumno) {
        linkedAlumno.textContent = "";
        linkedAlumno.classList.add("d-none");
        return;
    }
    linkedAlumno.textContent = `Alumno vinculado: ${alumno.nombre} | ${alumno.matricula} | ${alumno.licenciatura}`;
    linkedAlumno.classList.remove("d-none");
};

const resetFormState = () => {
    editIdInput.value = "";
    document.getElementById("create-form").reset();
    setLinkedAlumno(null);
    setFeedback(verifyStatus, "", "muted");
    modalTitle.textContent = "Agregar credencial";
    saveButton.textContent = "Guardar credencial";
    document.getElementById("create-matricula").readOnly = false;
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

const showResult = (data) => {
    currentCredenciales = [data];
    resultContainer.className = "detail-grid mt-3";
    resultContainer.innerHTML = "";
    const entries = flattenEntries(data).filter(([key]) => key !== "alumno.matricula");
    if (entries.length === 0) {
        resultPanel.classList.remove("d-none");
        resultContainer.innerHTML = '<div class="empty-state">Sin datos para mostrar.</div>';
        return;
    }

    entries.forEach(([key, value]) => {
        const item = document.createElement("div");
        item.className = "detail-item";
        item.innerHTML = `
            <span class="detail-label">${credencialLabelMap[key] ?? key}</span>
            <strong class="detail-value">${normalizeValue(value)}</strong>
        `;
        resultContainer.appendChild(item);
    });

    resultPanel.classList.remove("d-none");
};

const showList = (items) => {
    currentCredenciales = items;
    resultContainer.className = "stack-list mt-3";
    resultContainer.innerHTML = "";
    if (!items.length) {
        resultPanel.classList.remove("d-none");
        resultContainer.innerHTML = '<div class="empty-state">No hay registros para mostrar.</div>';
        return;
    }

    items.forEach((itemData) => {
        const card = document.createElement("article");
        card.className = "stack-item";
        flattenEntries(itemData)
            .filter(([key]) => key !== "alumno.matricula")
            .forEach(([key, value]) => {
                const block = document.createElement("div");
                block.innerHTML = `
                    <span class="detail-label">${credencialLabelMap[key] ?? key}</span>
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

const fetchAlumno = async (matricula) => {
    const response = await fetch(`/alumno/${encodeURIComponent(matricula)}`, {method: "GET"});
    if (!response.ok) {
        throw new Error("ALUMNO_NOT_FOUND");
    }
    return response.json();
};

const fetchCredencial = async (matricula) => {
    const response = await fetch(`/credencial/${encodeURIComponent(matricula)}`, {method: "GET"});
    if (!response.ok) {
        throw new Error("CREDENCIAL_NOT_FOUND");
    }
    return response.json();
};

const fetchAllCredenciales = async () => {
    const response = await fetch("/credencial", {method: "GET"});
    if (!response.ok) {
        throw new Error("CREDENCIAL_LIST_ERROR");
    }
    return response.json();
};

const updateCredencial = async (matricula, payload) => {
    const response = await fetch(`/credencial/${encodeURIComponent(matricula)}`, {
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

const verifyAlumnoExists = async (matricula) => {
    if (!matricula) {
        setFeedback(verifyStatus, "Indica una matricula para verificar.", "error");
        setLinkedAlumno(null);
        throw new Error("ALUMNO_NOT_FOUND");
    }
    setFeedback(verifyStatus, "Verificando alumno...", "muted");
    const alumno = await fetchAlumno(matricula);
    setFeedback(verifyStatus, "Alumno encontrado. Ya puedes registrar la credencial.", "success");
    setLinkedAlumno(alumno);
    return alumno;
};

const prefillFromQuery = () => {
    const params = new URLSearchParams(window.location.search);
    const matricula = params.get("matricula");
    if (!matricula) {
        return;
    }
    document.getElementById("create-matricula").value = matricula;
    document.getElementById("terminal").value = matricula;
    verifyAlumnoExists(matricula).catch(() => {
        setFeedback(verifyStatus, "La matricula recibida no corresponde a un alumno existente.", "error");
    });
};

document.getElementById("search-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const matricula = document.getElementById("terminal").value.trim();
    if (!matricula) {
        setFeedback(searchFeedback, "Indica una matricula para buscar.", "error");
        hideResult();
        return;
    }

    setFeedback(searchFeedback, "Buscando credencial...", "muted");
    try {
        const credencial = await fetchCredencial(matricula);
        showResult(credencial);
        if (credencial.alumno) {
            setLinkedAlumno(credencial.alumno);
        }
        setFeedback(searchFeedback, "Credencial encontrada.", "success");
    } catch (error) {
        hideResult();
        setFeedback(searchFeedback, "No se encontro una credencial con esa matricula.", "error");
    }
});

const handleShowAllCredenciales = async () => {
    setFeedback(searchFeedback, "Obteniendo credenciales...", "muted");
    try {
        const credenciales = await fetchAllCredenciales();
        showList(credenciales);
        setFeedback(searchFeedback, "Credenciales obtenidas correctamente.", "success");
    } catch (error) {
        hideResult();
        setFeedback(searchFeedback, "No se pudieron obtener las credenciales.", "error");
    }
};

window.handleShowAllCredenciales = handleShowAllCredenciales;
showAllButton.addEventListener("click", handleShowAllCredenciales);

document.getElementById("verify-alumno").addEventListener("click", async () => {
    const matricula = document.getElementById("create-matricula").value.trim();
    try {
        await verifyAlumnoExists(matricula);
    } catch (error) {
        setFeedback(verifyStatus, "No existe un alumno con esa matricula.", "error");
    }
});

document.getElementById("create-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const editId = editIdInput.value.trim();
    const matricula = document.getElementById("create-matricula").value.trim();
    const saldoRaw = document.getElementById("create-saldo").value.trim();
    const fechaExpedicion = document.getElementById("create-expedicion").value;
    const fechaVencimiento = document.getElementById("create-vencimiento").value;

    if (!matricula || !saldoRaw || !fechaExpedicion || !fechaVencimiento) {
        setFeedback(verifyStatus, "Completa todos los campos para registrar la credencial.", "error");
        return;
    }

    if (fechaVencimiento < fechaExpedicion) {
        setFeedback(verifyStatus, "La fecha de vencimiento no puede ser menor a la de expedicion.", "error");
        return;
    }

    const saldo = Number.parseFloat(saldoRaw);
    if (Number.isNaN(saldo) || saldo < 0) {
        setFeedback(verifyStatus, "Indica un saldo valido.", "error");
        return;
    }

    try {
        const alumno = await verifyAlumnoExists(matricula);
        if (editId) {
            await updateCredencial(editId, {
                matricula,
                saldo,
                fechaExpedicion,
                fechaVencimiento
            });
        } else {
            const response = await fetch("/credencial", {
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    matricula,
                    saldo,
                    fechaExpedicion,
                    fechaVencimiento
                })
            });

            if (!response.ok) {
                const message = await response.text();
                throw new Error(message || "CREATE_FAILED");
            }
        }

        const credencial = await fetchCredencial(matricula);
        credencial.alumno = credencial.alumno ?? alumno;
        document.getElementById("terminal").value = matricula;
        showResult(credencial);
        setLinkedAlumno(credencial.alumno);
        setFeedback(verifyStatus, editId ? "Credencial actualizada correctamente." : "Credencial registrada correctamente.", "success");
        if (credencialCreateModal) {
            credencialCreateModal.hide();
        }
        resetFormState();
    } catch (error) {
        if (error.message === "ALUMNO_NOT_FOUND") {
            setFeedback(verifyStatus, "No existe un alumno con esa matricula.", "error");
            return;
        }
        setFeedback(verifyStatus, editId ? "No se pudo actualizar la credencial." : "No se pudo registrar la credencial. Verifica si ya existe una para esa matricula.", "error");
    }
});

const loadCredencialForEdit = async (matricula) => {
    const credencial = await fetchCredencial(matricula);
    editIdInput.value = credencial.matricula;
    document.getElementById("create-matricula").value = credencial.matricula ?? "";
    document.getElementById("create-saldo").value = credencial.saldo ?? "";
    document.getElementById("create-expedicion").value = credencial.fechaExpedicion ? String(credencial.fechaExpedicion).slice(0, 10) : "";
    document.getElementById("create-vencimiento").value = credencial.fechaVencimiento ? String(credencial.fechaVencimiento).slice(0, 10) : "";
    document.getElementById("create-matricula").readOnly = true;
    modalTitle.textContent = "Actualizar credencial";
    saveButton.textContent = "Actualizar credencial";
    if (credencial.alumno) {
        setLinkedAlumno(credencial.alumno);
    } else {
        const alumno = await fetchAlumno(credencial.matricula);
        setLinkedAlumno(alumno);
    }
    credencialCreateModal.show();
};

editButton.addEventListener("click", async () => {
    const matricula = document.getElementById("terminal").value.trim();
    if (!matricula) {
        setFeedback(searchFeedback, "Indica la matricula para editar.", "error");
        return;
    }
    try {
        await loadCredencialForEdit(matricula);
        setFeedback(searchFeedback, "Credencial cargada para actualizar.", "success");
    } catch (error) {
        setFeedback(searchFeedback, "No se encontro una credencial con esa matricula.", "error");
    }
});

deleteButton.addEventListener("click", async () => {
    const matricula = document.getElementById("terminal").value.trim();
    if (!matricula) {
        setFeedback(searchFeedback, "Indica la matricula para eliminar.", "error");
        return;
    }
    const confirmed = window.confirm(`Eliminar credencial ${matricula}?`);
    if (!confirmed) {
        return;
    }
    const response = await fetch(`/credencial/${encodeURIComponent(matricula)}`, {method: "DELETE"});
    if (!response.ok) {
        setFeedback(searchFeedback, "No se pudo eliminar la credencial.", "error");
        return;
    }
    const credenciales = await fetchAllCredenciales().catch(() => []);
    showList(credenciales);
    setFeedback(searchFeedback, "Credencial eliminada correctamente.", "success");
});

credencialCreateModalElement?.addEventListener("hidden.bs.modal", () => {
    resetFormState();
});

prefillFromQuery();
