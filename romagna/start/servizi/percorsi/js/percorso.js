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
                if (!res.ok) throw new Error(`Registro API: HTTP ${res.status}`);
                const cfg = await res.json();
                if (cfg?.status !== "ok" || !cfg.url) throw new Error("API non disponibile.");
                apiUrl = cfg.url;
                return apiUrl;
            } finally {
                pendingReq = null;
            }
        })();
    }

    return pendingReq;
}


const params = new URLSearchParams(window.location.search);
const basin = params.get('basin');
const routeID = params.get('routeId');
const shapeID = params.get('shapeId');
const codiceSpan = document.getElementById('codice-span');
const destSpan = document.getElementById('destinazione-span');
const mapContainer = document.getElementById('map-container');
const tableContainer = document.getElementById('tabella-container');

codiceSpan.textContent = shapeID;

async function loadRouteLabel(url, basinPath) {
    try {
        const response = await fetch(`${url}/shapeslist/${basinPath}/${encodeURIComponent(routeID)}`);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const shapes = await response.json();
        const shape = shapes?.find(item => String(item.shape_id) === shapeID);
        if (!shape) return;
        const line = document.createElement('strong');
        line.textContent = shape.line;
        const destination = document.createElement('strong');
        destination.textContent = shape.destination;
        destSpan.replaceChildren(line, ' - ', destination);
    } catch (error) {
        console.error('Errore nel caricamento della destinazione:', error);
    }
}

async function loadRoute() {
    if (!basin || !shapeID) {
        tableContainer.textContent = 'Seleziona un bacino e un percorso.';
        return;
    }
    try {
        const url = await getApiUrl();
        const basinPath = encodeURIComponent(basin);
        const response = await fetch(`${url}/routestops/${basinPath}/${encodeURIComponent(shapeID)}`);
        if (!response.ok && response.status !== 404) throw new Error(`HTTP ${response.status}`);
        const stops = response.ok ? await response.json() : null;
        if (!stops?.length) {
            tableContainer.textContent = 'Percorso non trovato.';
            return;
        }

        const query = new URLSearchParams({ mode: 'shapes', basin, shapeId: shapeID });
        const mapUrl = `/romagna/start/servizi/mappa/index.html?${query}`;
        const mapFrame = document.createElement('iframe');
        mapFrame.src = mapUrl;
        mapFrame.height = '600';
        mapFrame.title = 'Mappa del percorso';
        const fullscreenLink = document.createElement('a');
        fullscreenLink.href = mapUrl;
        fullscreenLink.textContent = 'Espandi a tutto schermo';
        mapContainer.replaceChildren(mapFrame, fullscreenLink);

        const table = document.createElement('table');
        table.createTHead().innerHTML = `
            <tr>
                <th scope="col" class="linea" style="text-align:center;">Nome:</th>
                <th scope="col" class="linea" style="text-align:center;">Codice:</th>
            </tr>`;
        const tbody = table.createTBody();
        stops.forEach((stop, index) => {
            const row = tbody.insertRow();
            if (index % 2 !== 0) row.className = 'even';
            const hasCode = stop.stop_code != null && stop.stop_code !== '';
            const stopQuery = new URLSearchParams({ code: stop.stop_code, basin });
            for (const value of [stop.stop_name, stop.stop_code]) {
                const cell = row.insertCell();
                cell.className = 'uguale';
                if (!hasCode || value == null || value === '') {
                    cell.textContent = value ?? '';
                    continue;
                }
                const link = document.createElement('a');
                link.href = `/romagna/start/servizi/fermate/fermata.html?${stopQuery}`;
                link.className = 'bianco';
                link.textContent = value;
                cell.appendChild(link);
            }
        });
        tableContainer.replaceChildren(table);
        if (routeID) loadRouteLabel(url, basinPath);
    } catch (error) {
        console.error('Errore nel caricamento del percorso:', error);
        tableContainer.textContent = 'Impossibile caricare il percorso.';
    }
}

loadRoute();
