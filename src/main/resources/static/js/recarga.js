const resultPanel = document.getElementById("result-panel");
const resultContainer = document.getElementById("result");
const searchFeedback = document.getElementById("search-feedback");
const createFeedback = document.getElementById("create-feedback");
const linkedCredencial = document.getElementById("linked-credencial");
const summaryStrip = document.getElementById("summary-strip");
const recargaCreateModalElement = document.getElementById("recarga-create-modal");
const recargaCreateModal = recargaCreateModalElement ? bootstrap.Modal.getOrCreateInstance(recargaCreateModalElement) : null;
const editIdInput = document.getElementById("edit-id");
const saveButton = document.getElementById("save-button");
const modalTitle = document.getElementById("recarga-create-modal-label");
const showAllButton = document.getElementById("show-all-button");
const editButton = document.getElementById("edit-button");
const deleteButton = document.getElementById("delete-button");
let currentRecargas = [];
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
    modalTitle.textContent = "Agregar recarga";
    saveButton.textContent = "Guardar recarga";
};

const showSummary = (matricula, recargas) => {
    if (!recargas.length) {
        summaryStrip.classList.add("d-none");
        summaryStrip.textContent = "";
        return;
    }
    const total = recargas.reduce((sum, item) => sum + (Number(item.montoRecargado) || 0), 0);
    summaryStrip.textContent = `Matricula: ${matricula} | Recargas: ${recargas.length} | Total recargado: ${formatAmount(total)}`;
    summaryStrip.classList.remove("d-none");
};

const showRecargas = (recargas, matricula) => {
    currentRecargas = recargas;
    currentMatricula = matricula;
    resultContainer.innerHTML = "";
    if (!recargas.length) {
        resultContainer.innerHTML = '<div class="empty-state">No hay recargas registradas.</div>';
        resultPanel.classList.remove("d-none");
        showSummary(matricula, recargas);
        return;
    }

    recargas.forEach((recarga) => {
        const item = document.createElement("article");
        item.className = "stack-item";
        item.innerHTML = `
            <div>
                <span class="detail-label">ID</span>
                <strong class="detail-value">${recarga.idRecarga ?? "Sin dato"}</strong>
            </div>
            <div>
                <span class="detail-label">Matricula</span>
                <strong class="detail-value">${recarga.matricula ?? "Sin dato"}</strong>
            </div>
            <div>
                <span class="detail-label">Fecha</span>
                <strong class="detail-value">${formatDateTime(recarga.fechaRecarga)}</strong>
            </div>
            <div>
                <span class="detail-label">Monto</span>
                <strong class="detail-value">${formatAmount(recarga.montoRecargado)}</strong>
            </div>
        `;
        resultContainer.appendChild(item);
    });

    resultPanel.classList.remove("d-none");
    showSummary(matricula, recargas);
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

const fetchRecargas = async (matricula) => {
    const response = await fetch(`/recarga/credencial/${encodeURIComponent(matricula)}`, {method: "GET"});
    if (!response.ok) {
        throw new Error("RECARGA_NOT_FOUND");
    }
    return response.json();
};

const fetchAllRecargas = async () => {
    const response = await fetch("/recarga", {method: "GET"});
    if (!response.ok) {
        throw new Error("RECARGA_LIST_ERROR");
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

    setFeedback(searchFeedback, "Buscando recargas...", "muted");
    try {
        const recargas = await fetchRecargas(matricula);
        showRecargas(recargas, matricula);
        setFeedback(searchFeedback, "Recargas obtenidas correctamente.", "success");
    } catch (error) {
        hideResult();
        setFeedback(searchFeedback, "No se pudieron obtener las recargas de esa matricula.", "error");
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
    setFeedback(searchFeedback, "Obteniendo recargas...", "muted");
    try {
        const recargas = await fetchAllRecargas();
        showRecargas(recargas, "Todas");
        setFeedback(searchFeedback, "Recargas obtenidas correctamente.", "success");
    } catch (error) {
        hideResult();
        setFeedback(searchFeedback, "No se pudieron obtener las recargas.", "error");
    }
});

document.getElementById("create-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const matricula = document.getElementById("create-matricula").value.trim();
    const monto = Number.parseFloat(document.getElementById("create-monto").value.trim());
    const fechaRecarga = document.getElementById("create-fecha").value;
    const editId = editIdInput.value.trim();

    if (!matricula || Number.isNaN(monto) || monto <= 0) {
        setFeedback(createFeedback, "Completa los datos requeridos para la recarga.", "error");
        return;
    }

    try {
        await verifyCredencialExists(matricula);
        const payload = {
            matricula,
            montoRecargado: monto
        };
        if (fechaRecarga) {
            payload.fechaRecarga = new Date(fechaRecarga).toISOString();
        }

        const response = await fetch(editId ? `/recarga/${encodeURIComponent(editId)}` : "/recarga", {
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
        const recargas = await fetchRecargas(matricula);
        showRecargas(recargas, matricula);
        setFeedback(createFeedback, editId ? "Recarga actualizada correctamente." : "Recarga registrada correctamente.", "success");
        const credencial = await fetchCredencial(matricula);
        setLinkedCredencial(credencial);
        if (recargaCreateModal) {
            recargaCreateModal.hide();
        }
        resetFormState();
    } catch (error) {
        if (error.message === "CREDENCIAL_NOT_FOUND") {
            setFeedback(createFeedback, "No existe una credencial con esa matricula.", "error");
            return;
        }
        setFeedback(createFeedback, editId ? "No se pudo actualizar la recarga." : "No se pudo registrar la recarga.", "error");
    }
});

const loadRecargaForEdit = async (id) => {
    const response = await fetch(`/recarga/${encodeURIComponent(id)}`, {method: "GET"});
    if (!response.ok) {
        throw new Error("RECARGA_NOT_FOUND");
    }
    const recarga = await response.json();
    editIdInput.value = recarga.idRecarga;
    document.getElementById("create-matricula").value = recarga.matricula ?? "";
    document.getElementById("create-monto").value = recarga.montoRecargado ?? "";
    document.getElementById("create-fecha").value = recarga.fechaRecarga ? new Date(recarga.fechaRecarga).toISOString().slice(0, 16) : "";
    modalTitle.textContent = "Actualizar recarga";
    saveButton.textContent = "Actualizar recarga";
    const credencial = await fetchCredencial(recarga.matricula);
    setLinkedCredencial(credencial);
    recargaCreateModal.show();
};

editButton.addEventListener("click", async () => {
    const id = document.getElementById("terminal").value.trim();
    if (!id) {
        setFeedback(searchFeedback, "Indica el id de recarga para editar.", "error");
        return;
    }
    try {
        await loadRecargaForEdit(id);
        setFeedback(searchFeedback, "Recarga cargada para actualizar.", "success");
    } catch (error) {
        setFeedback(searchFeedback, "No se encontro una recarga con ese id.", "error");
    }
});

deleteButton.addEventListener("click", async () => {
    const id = document.getElementById("terminal").value.trim();
    if (!id) {
        setFeedback(searchFeedback, "Indica el id de recarga para eliminar.", "error");
        return;
    }
    const confirmed = window.confirm(`Eliminar recarga ${id}?`);
    if (!confirmed) {
        return;
    }
    const response = await fetch(`/recarga/${encodeURIComponent(id)}`, {method: "DELETE"});
    if (!response.ok) {
        setFeedback(searchFeedback, "No se pudo eliminar la recarga.", "error");
        return;
    }
    const updated = currentMatricula === "Todas"
        ? await fetchAllRecargas().catch(() => [])
        : await fetchRecargas(currentMatricula).catch(() => []);
    showRecargas(updated, currentMatricula || "Todas");
    setFeedback(searchFeedback, "Recarga eliminada correctamente.", "success");
});

recargaCreateModalElement?.addEventListener("hidden.bs.modal", () => {
    resetFormState();
});
