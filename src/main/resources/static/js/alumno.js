const normalizeValue = (value) => {
    }
    if (typeof value === "string") {
        const tIndex = value.indexOf("T");
    }
    return String(value);
};


    const entries = Object.entries(data ?? {});
    if (entries.length === 0) {
        return;
    }

    const preferredOrder = ["matricula", "nombre", "correoInstitucional", "licenciatura"];
    const orderedKeys = [
        ...preferredOrder.filter((key) => key in (data ?? {})),
        ...entries.map(([key]) => key).filter((key) => !preferredOrder.includes(key)).sort()
    ];

    orderedKeys.forEach((key) => {


        });
};

        return;
    }


    if (!response.ok) {
    }
    return response.json();




});

    event.preventDefault();
});
