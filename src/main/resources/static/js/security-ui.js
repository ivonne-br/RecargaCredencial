window.appSecurity = (() => {
    let session = null;
    let loadingPromise = null;

    const resolveRoleLabel = (roles) => {
        if (!Array.isArray(roles)) {
            return "Tipo no disponible";
        }
        if (roles.includes("ROLE_ADMIN")) {
            return "Administrador";
        }
        if (roles.includes("ROLE_CONSULTA")) {
            return "Estandar";
        }
        return roles.join(", ");
    };

    const loadSession = async () => {
        if (session) {
            return session;
        }
        if (!loadingPromise) {
            loadingPromise = fetch("/api/seguridad/me", {method: "GET"})
                .then((response) => {
                    if (!response.ok) {
                        throw new Error("SESSION_ERROR");
                    }
                    return response.json();
                })
                .then((data) => {
                    session = data;
                    const userElement = document.getElementById("session-user");
                    const roleElement = document.getElementById("session-role");
                    if (userElement) {
                        userElement.textContent = data.username;
                    }
                    if (roleElement) {
                        roleElement.textContent = resolveRoleLabel(data.roles);
                    }
                    return data;
                });
        }
        return loadingPromise;
    };

    const canWrite = () => Array.isArray(session?.roles) && session.roles.includes("ROLE_ADMIN");

    return {
        ensureLoaded: loadSession,
        canWrite
    };
})();

document.addEventListener("DOMContentLoaded", () => {
    window.appSecurity.ensureLoaded().catch(() => {
        const userElement = document.getElementById("session-user");
        const roleElement = document.getElementById("session-role");
        if (userElement) {
            userElement.textContent = "Usuario no disponible";
        }
        if (roleElement) {
            roleElement.textContent = "Tipo no disponible";
        }
    });
});
