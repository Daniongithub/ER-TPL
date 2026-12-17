// Non usare var: usare let/const. Per i link nelle tabelle usare <a href>, mai onclick sulle celle.
const API_ENDPOINT = "https://ertpl-ha.cfw.serverissimo.com/mezzi";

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


const tableContainer = document.getElementById('table-container');

//Create table
const table = document.createElement('table');

//Spawn table head
const thead = document.createElement('thead');
thead.innerHTML = `
    <th>Matricola</th>
    <th>Targa</th>
    <th>Mezzo</th>
    <th>Bacino</th>
    <th>Ultimo servizio</th>
`;
table.appendChild(thead);

getApiUrl().then(url => {
    fetch(url + "/list/START")
        .then(response => {
            if (!response.ok) {
                tableContainer.innerHTML = "<strong>Errore nella lettura dell'elenco mezzi.</strong>";
                throw new Error("Errore nel caricamento dei dati.");
            }
            return response.json();
        })
        .then(data => {
            //Remove loading
            tableContainer.innerHTML = '';

            //Fill the table
            data.forEach((bus, idx) => {
                const tr = document.createElement('tr');

                if (!bus.last_seen_datetime) {
                    bus.last_seen_datetime = "-";
                }
                if (!bus.plate_num) {
                    bus.plate_num = "-";
                }
                if (!bus.basin) {
                    bus.basin = "-";
                }
                tr.className = bus.status;
                tr.innerHTML = `
                    <td><a class="no-decoration" href="${bus.page_link}">${bus.number}</a></td>
                    <td>${bus.plate_num}</td>
                    <td>${bus.model}</td>
                    <td>${bus.basin}</td>
                    <td>${bus.last_seen_datetime}</td>
                `;
                if (idx % 2 != 0) {
                    tr.classList.add("even");
                }

                table.appendChild(tr)
            });

            tableContainer.appendChild(table);
        })
});