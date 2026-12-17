const API_ENDPOINT = "https://ertpl-ha.cfw.serverissimo.com/start";

//Stores url to avoid multiple requests
let apiUrl = null;
let pendingReq = null;

async function getApiUrl() {
    if (apiUrl) return apiUrl;

    if (!pendingReq) {
        pendingReq = (async () => {
            try {
                const res = await fetch(API_ENDPOINT);
                const cfg = await res.json();
                if (cfg.status !== "ok") return null;
                apiUrl = cfg.url;
                return apiUrl;
            } finally {
                pendingReq = null;
            }
        })();
    }

    return pendingReq;
}


const tableContainer = document.getElementById('tabella-container');
const basinSelect = document.getElementById('basin-select');
const dateInput = document.getElementById("date-input");

async function caricaDati() {
    tableContainer.innerHTML = `<p>Caricamento in corso...</p>`;

    let basin = basinSelect.value;
    let date = dateInput.value;
    const url = await getApiUrl() + `/corsesopp/${basin}/${date}`;

    try {
        const response = await fetch(url);
        if (!response.ok && response.status != 404) {
            throw new Error(`Errore nella richiesta. Stato HTTP: ${response.status}`);
        } else if (response.status == 404) {
            tableContainer.innerHTML = `<p>Nessuna corsa soppressa.</p>`;
            return
        }
        const data = await response.json();

        //Table head
        const table = document.createElement('table');
        const thead = document.createElement('thead');
        thead.innerHTML = `
            <th>Linea</th>
            <th>Fermata di inizio</th>
            <th>Ora di inizio</th>
            <th>Fermata di fine</th>
            <th>Ora di fine</th>
        `;
        table.appendChild(thead);

        //Fill table
        const tbody = document.createElement('tbody');
        data.forEach(element => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${element.line}</td>
                <td>${element.start_stop_name}</td>
                <td>${element.from}</td>
                <td>${element.end_stop_name}</td>
                <td>${element.to}</td>
            `;
            tbody.appendChild(tr);
        });
        table.appendChild(tbody);
        tableContainer.innerHTML = '';
        tableContainer.appendChild(table);
    } catch (error) {
        console.error("Errore nel il caricamento dati:", error);
        tableContainer.innerHTML = `Errore nel il caricamento dei dati.`;
    }
}

// Imposta la data di oggi come default nell'input
if (dateInput) {
    dateInput.value = new Date().toISOString().slice(0, 10);
}