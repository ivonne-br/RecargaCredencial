console.log("Hola.");

const baseURL = () => {
    const parametro = document.getElementById("terminal").value.trim();
    if (!parametro) {
        alert("Indica un id de alumno.");
        return;
    }

    const string ="alumno";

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

            document.getElementById("image").src = "/assets/img/teminalNotFound.jpg";

            document.getElementById("parameterValue0").textContent = myJson.id ?? "";
            document.getElementById("parameterValue1").textContent = myJson.nombre ?? "";
            document.getElementById("parameterValue2").textContent = myJson.apellido ?? "";
            document.getElementById("parameterValue3").textContent = myJson.calificacion ?? "";

            /*
            for (index in arrValue) {
                document.getElementById("parameterValue" + index).innerHTML =
                    arrValue[index];
            }
            */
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
    baseURL();
});
