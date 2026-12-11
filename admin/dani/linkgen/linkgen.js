const form = document.getElementById("generatore");
const link = document.getElementById("link");
const output = document.getElementById("output");

form.addEventListener("submit", event => {
    event.preventDefault();

    let url;
    try {
        url = new URL(link.value.trim());
    } catch {
        alert("URL non valido.");
        return;
    }

    const path = url.searchParams.get("file");
    if (!path?.trim()) {
        alert("Parametro ?file= mancante nell'URL.");
        return;
    }

    const attributi = `data-path="${escapeHtml(path)}" alt="Caricamento in corso..."`;
    if (form.dataset.tipo === "td") {
        output.textContent = `<td><a><img ${attributi}></a></td>`;
        return;
    }

    const articolo = document.getElementById("flag").checked;
    const classe = articolo ? 'class="copertina" width="500vw"' : 'class="bus"';
    output.textContent = `<img ${classe} ${attributi}>`;
});

function pulisci() {
    link.value = "";
    pulisciOutput();
}
