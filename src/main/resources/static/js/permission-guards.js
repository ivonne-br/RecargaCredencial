const setGuardMessage = (element, action) => {
    if (!element) {
        return;
    }
    element.textContent = `Usuario sin acceso para ${action}.`;
    element.className = "form-feedback is-error";
};

document.addEventListener("DOMContentLoaded", () => {
    const createButton = document.getElementById("create-button");
    const editButton = document.getElementById("edit-button");
    const deleteButton = document.getElementById("delete-button");
    const createForm = document.getElementById("create-form");
    const editIdInput = document.getElementById("edit-id");
    const searchFeedback = document.getElementById("search-feedback");
    const createFeedback = document.getElementById("create-feedback") || document.getElementById("verify-status");
    const modalElement = document.getElementById("alumno-create-modal")
        || document.getElementById("credencial-create-modal")
        || document.getElementById("recarga-create-modal")
        || document.getElementById("transaccion-create-modal");
    const modal = modalElement ? bootstrap.Modal.getOrCreateInstance(modalElement) : null;

    const guardWrite = async (element, action) => {
        await window.appSecurity.ensureLoaded();
        if (window.appSecurity.canWrite()) {
            return true;
        }
        setGuardMessage(element, action);
        return false;
    };

    createButton?.addEventListener("click", async (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        if (!await guardWrite(searchFeedback || createFeedback, "agregar")) {
            return;
        }
        modal?.show();
    }, true);

    editButton?.addEventListener("click", async (event) => {
        if (await guardWrite(searchFeedback || createFeedback, "editar")) {
            return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
    }, true);

    deleteButton?.addEventListener("click", async (event) => {
        if (await guardWrite(searchFeedback || createFeedback, "eliminar")) {
            return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
    }, true);

    createForm?.addEventListener("submit", async (event) => {
        const action = editIdInput?.value?.trim() ? "editar" : "agregar";
        if (await guardWrite(createFeedback || searchFeedback, action)) {
            return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
    }, true);
});
