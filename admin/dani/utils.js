function escapeHtml(testo) {
    return testo
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;");
}

async function copiaOutput() {
    const codice = document.getElementById("output").textContent;
    if (!codice) return;

    try {
        await navigator.clipboard.writeText(codice);
    } catch {
        alert("Copia negli appunti non riuscita. Puoi selezionare e copiare il codice manualmente.");
    }
}

function pulisciOutput() {
    document.getElementById("output").textContent = "";
}
