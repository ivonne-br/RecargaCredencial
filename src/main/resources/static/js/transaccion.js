const resultPanel = document.getElementById("result-panel");
const resultContainer = document.getElementById("result");
const searchFeedback = document.getElementById("search-feedback");
const createFeedback = document.getElementById("create-feedback");
const linkedCredencial = document.getElementById("linked-credencial");
const summaryStrip = document.getElementById("summary-strip");
const transaccionCreateModalElement = document.getElementById("transaccion-create-modal");
const transaccionCreateModal = transaccionCreateModalElement ? bootstrap.Modal.getOrCreateInstance(transaccionCreateModalElement) : null;
const editIdInput = document.getElementById("edit-id");
const saveButton = document.getElementById("save-button");
const modalTitle = document.getElementById("transaccion-create-modal-label");
const showAllButton = document.getElementById("show-all-button");
const editButton = document.getElementById("edit-button");
const deleteButton = document.getElementById("delete-button");
let currentTransacciones = [];
let currentMatricula = "";

const formatDateTime = (value) => {
    if (!value) {
        return "Sin dato";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return String(value);
    }
    return date.toLocaleString("es-MX");
};

const formatAmount = (value) => {
    const amount = Number(value);
    if (Number.isNaN(amount)) {
        return "Sin dato";
    }
    return amount.toFixed(2);
};

const setFeedback = (element, message, type = "muted") => {
    element.textContent = message;
    element.className = "form-feedback";
    if (message) {
        element.classList.add(`is-${type}`);
    }
};

const setLinkedCredencial = (credencial) => {
    if (!credencial) {
        linkedCredencial.textContent = "";
        linkedCredencial.classList.add("d-none");
        return;
    }
    linkedCredencial.textContent = `Credencial activa: ${credencial.matricula} | Saldo actual: ${formatAmount(credencial.saldo)}`;
    linkedCredencial.classList.remove("d-none");
};

const resetFormState = () => {
    editIdInput.value = "";
    document.getElementById("create-form").reset();
    setLinkedCredencial(null);
    setFeedback(createFeedback, "", "muted");
    modalTitle.textContent = "Agregar transaccion";
    saveButton.textContent = "Guardar transaccion";
};

const showSummary = (matricula, transacciones) => {
    if (!transacciones.length) {
        summaryStrip.classList.add("d-none");
        summaryStrip.textContent = "";
        return;
    }
    const total = transacciones.reduce((sum, item) => sum + (Number(item.costo) || 0), 0);
    summaryStrip.textContent = `Matricula: ${matricula} | Transacciones: ${transacciones.length} | Total consumido: ${formatAmount(total)}`;
    summaryStrip.classList.remove("d-none");
};

const showTransacciones = (transacciones, matricula) => {
    currentTransacciones = transacciones;
    currentMatricula = matricula;
    resultContainer.innerHTML = "";
    if (!transacciones.length) {
        resultContainer.innerHTML = '<div class="empty-state">No hay transacciones registradas.</div>';
        resultPanel.classList.remove("d-none");
        showSummary(matricula, transacciones);
        return;
    }

    transacciones.forEach((transaccion) => {
        const item = document.createElement("article");
        item.className = "stack-item";
        item.innerHTML = `
            <div>
                <span class="detail-label">ID</span>
                <strong class="detail-value">${transaccion.idTransaccion ?? "Sin dato"}</strong>
            </div>
            <div>
                <span class="detail-label">Matricula</span>
                <strong class="detail-value">${transaccion.matricula ?? "Sin dato"}</strong>
            </div>
            <div>
                <span class="detail-label">Fecha</span>
                <strong class="detail-value">${formatDateTime(transaccion.fecha)}</strong>
            </div>
            <div>
                <span class="detail-label">Tipo</span>
                <strong class="detail-value">${transaccion.tipoOperacion ?? "Sin dato"}</strong>
            </div>
            <div>
                <span class="detail-label">Costo</span>
                <strong class="detail-value">${formatAmount(transaccion.costo)}</strong>
            </div>
        `;
        resultContainer.appendChild(item);
    });

    resultPanel.classList.remove("d-none");
    showSummary(matricula, transacciones);
};

const hideResult = () => {
    resultPanel.classList.add("d-none");
    resultContainer.innerHTML = "";
    summaryStrip.classList.add("d-none");
    summaryStrip.textContent = "";
};

const fetchCredencial = async (matricula) => {
    const response = await fetch(`/credencial/${encodeURIComponent(matricula)}`, {method: "GET"});
    if (!response.ok) {
        throw new Error("CREDENCIAL_NOT_FOUND");
    }
    return response.json();
};

const fetchTransacciones = async (matricula) => {
    const response = await fetch(`/transaccion/credencial/${encodeURIComponent(matricula)}`, {method: "GET"});
    if (!response.ok) {
        throw new Error("TRANSACCION_NOT_FOUND");
    }
    return response.json();
};

const fetchAllTransacciones = async () => {
    const response = await fetch("/transaccion", {method: "GET"});
    if (!response.ok) {
        throw new Error("TRANSACCION_LIST_ERROR");
    }
    return response.json();
};

const verifyCredencialExists = async (matricula) => {
    if (!matricula) {
        setFeedback(createFeedback, "Indica una matricula para verificar.", "error");
        setLinkedCredencial(null);
        throw new Error("CREDENCIAL_NOT_FOUND");
    }
    setFeedback(createFeedback, "Verificando credencial...", "muted");
    const credencial = await fetchCredencial(matricula);
    setFeedback(createFeedback, "Credencial encontrada.", "success");
    setLinkedCredencial(credencial);
    return credencial;
};

document.getElementById("search-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const matricula = document.getElementById("terminal").value.trim();
    if (!matricula) {
        setFeedback(searchFeedback, "Indica una matricula para buscar.", "error");
        hideResult();
        return;
    }

    setFeedback(searchFeedback, "Buscando transacciones...", "muted");
    try {
        const transacciones = await fetchTransacciones(matricula);
        showTransacciones(transacciones, matricula);
        setFeedback(searchFeedback, "Transacciones obtenidas correctamente.", "success");
    } catch (error) {
        hideResult();
        setFeedback(searchFeedback, "No se pudieron obtener las transacciones de esa matricula.", "error");
    }
});

document.getElementById("verify-credencial").addEventListener("click", async () => {
    const matricula = document.getElementById("create-matricula").value.trim();
    try {
        await verifyCredencialExists(matricula);
    } catch (error) {
        setFeedback(createFeedback, "No existe una credencial con esa matricula.", "error");
    }
});

showAllButton.addEventListener("click", async () => {
    setFeedback(searchFeedback, "Obteniendo transacciones...", "muted");
    try {
        const transacciones = await fetchAllTransacciones();
        showTransacciones(transacciones, "Todas");
        setFeedback(searchFeedback, "Transacciones obtenidas correctamente.", "success");
    } catch (error) {
        hideResult();
        setFeedback(searchFeedback, "No se pudieron obtener las transacciones.", "error");
    }
});

document.getElementById("create-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const matricula = document.getElementById("create-matricula").value.trim();
    const tipoOperacion = document.getElementById("create-tipo").value;
    const costo = Number.parseFloat(document.getElementById("create-costo").value.trim());
    const fecha = document.getElementById("create-fecha").value;
    const editId = editIdInput.value.trim();

    if (!matricula || !tipoOperacion || Number.isNaN(costo) || costo <= 0) {
        setFeedback(createFeedback, "Completa los datos requeridos para la transaccion.", "error");
        return;
    }

    try {
        await verifyCredencialExists(matricula);
        const payload = {
            matricula,
            tipoOperacion,
            costo
        };
        if (fecha) {
            payload.fecha = new Date(fecha).toISOString();
        }

        const response = await fetch(editId ? `/transaccion/${encodeURIComponent(editId)}` : "/transaccion", {
            method: editId ? "PUT" : "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const message = await response.text();
            throw new Error(message || "CREATE_FAILED");
        }

        if (editId) {
            await response.text();
        } else {
            await response.json();
        }
        document.getElementById("terminal").value = matricula;
        const transacciones = await fetchTransacciones(matricula);
        showTransacciones(transacciones, matricula);
        setFeedback(createFeedback, editId ? "Transaccion actualizada correctamente." : "Transaccion registrada correctamente.", "success");
        const credencial = await fetchCredencial(matricula);
        setLinkedCredencial(credencial);
        if (transaccionCreateModal) {
            transaccionCreateModal.hide();
        }
        resetFormState();
    } catch (error) {
        if (error.message === "CREDENCIAL_NOT_FOUND") {
            setFeedback(createFeedback, "No existe una credencial con esa matricula.", "error");
            return;
        }
        setFeedback(createFeedback, editId ? "No se pudo actualizar la transaccion." : "No se pudo registrar la transaccion. Verifica el saldo disponible.", "error");
    }
});

const loadTransaccionForEdit = async (id) => {
    const response = await fetch(`/transaccion/${encodeURIComponent(id)}`, {method: "GET"});
    if (!response.ok) {
        throw new Error("TRANSACCION_NOT_FOUND");
    }
    const transaccion = await response.json();
    editIdInput.value = transaccion.idTransaccion;
    document.getElementById("create-matricula").value = transaccion.matricula ?? "";
    document.getElementById("create-tipo").value = transaccion.tipoOperacion ?? "";
    document.getElementById("create-costo").value = transaccion.costo ?? "";
    document.getElementById("create-fecha").value = transaccion.fecha ? new Date(transaccion.fecha).toISOString().slice(0, 16) : "";
    modalTitle.textContent = "Actualizar transaccion";
    saveButton.textContent = "Actualizar transaccion";
    const credencial = await fetchCredencial(transaccion.matricula);
    setLinkedCredencial(credencial);
    transaccionCreateModal.show();
};

editButton.addEventListener("click", async () => {
    const id = document.getElementById("terminal").value.trim();
    if (!id) {
        setFeedback(searchFeedback, "Indica el id de transaccion para editar.", "error");
        return;
    }
    try {
        await loadTransaccionForEdit(id);
        setFeedback(searchFeedback, "Transaccion cargada para actualizar.", "success");
    } catch (error) {
        setFeedback(searchFeedback, "No se encontro una transaccion con ese id.", "error");
    }
});

deleteButton.addEventListener("click", async () => {
    const id = document.getElementById("terminal").value.trim();
    if (!id) {
        setFeedback(searchFeedback, "Indica el id de transaccion para eliminar.", "error");
        return;
    }
    const confirmed = window.confirm(`Eliminar transaccion ${id}?`);
    if (!confirmed) {
        return;
    }
    const response = await fetch(`/transaccion/${encodeURIComponent(id)}`, {method: "DELETE"});
    if (!response.ok) {
        setFeedback(searchFeedback, "No se pudo eliminar la transaccion.", "error");
        return;
    }
    const updated = currentMatricula === "Todas"
        ? await fetchAllTransacciones().catch(() => [])
        : await fetchTransacciones(currentMatricula).catch(() => []);
    showTransacciones(updated, currentMatricula || "Todas");
    setFeedback(searchFeedback, "Transaccion eliminada correctamente.", "success");
});

transaccionCreateModalElement?.addEventListener("hidden.bs.modal", () => {
    resetFormState();
});
