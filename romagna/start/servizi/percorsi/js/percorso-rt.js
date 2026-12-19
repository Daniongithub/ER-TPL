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
const tripId = params.get('tripId');
const basin = params.get('basin') || tripId?.match(/^(RA|FC|RN)/)?.[0];
const codiceSpan = document.getElementById('codice-span');
const ritSpan = document.getElementById('ritardo-span');
const container = document.getElementById('tabella-container');

let backend;
let loading = false;
let refreshPending = false;

codiceSpan.textContent = tripId;

function connectBackend(url) {
    if (typeof EventSource === 'undefined' || backend) return;
    backend = new EventSource(url + '/events');
    backend.addEventListener('trip_updates', loadNextStops);
}

function renderNextStops(stops, delay) {
    ritSpan.textContent = delay == null ? '—' : delay > 0 ? `+${delay}` : delay;
    ritSpan.style.color = delay == null ? '' : delay > 0 ? 'rgba(255, 50, 50, 1)' : 'green';

    const tables = document.createDocumentFragment();
    for (const stop of stops) {
        const table = document.createElement('table');
        const header = document.createElement('th');
        header.colSpan = 2;
        header.style.textAlign = 'center';
        const stopBasin = stop.basin || basin;
        if (stopBasin && stop.stop_code != null && stop.stop_code !== '') {
            const query = new URLSearchParams({ code: stop.stop_code, basin: stopBasin });
            const link = document.createElement('a');
            link.href = `/romagna/start/servizi/fermate/fermata.html?${query}`;
            link.className = 'bianco';
            link.textContent = stop.stop_name || stop.stop_code;
            header.appendChild(link);
        } else {
            header.textContent = stop.stop_name ?? 'Fermata';
        }
        table.createTHead().insertRow().appendChild(header);
        const body = table.createTBody();
        const fields = [
            ['Orario previsto:', stop.planned_arrival],
            ['Orario in tempo reale:', stop.arrival_time],
            ['Codice fermata:', stop.stop_code],
            ['Ritardo:', stop.delay]
        ];
        fields.forEach(([label, value], index) => {
            const row = body.insertRow();
            if (index % 2 !== 0) row.className = 'even';
            const labelCell = row.insertCell();
            labelCell.className = 'uguale';
            labelCell.textContent = label;
            const valueCell = row.insertCell();
            valueCell.className = 'uguale';
            valueCell.textContent = value ?? '—';
        });
        tables.appendChild(table);
    }
    container.replaceChildren(tables);
    if (!stops.length) container.textContent = 'Nessun dato disponibile per questa corsa.';
}

async function loadNextStops() {
    if (loading) {
        refreshPending = true;
        return;
    }
    loading = true;
    try {
        const url = await getApiUrl();
        connectBackend(url);
        const response = await fetch(`${url}/nextstops/${encodeURIComponent(tripId)}`, { cache: 'no-store' });
        if (!response.ok && response.status !== 404) throw new Error(`HTTP ${response.status}`);
        const data = response.ok ? await response.json() : null;
        const stops = data?.stops ?? [];
        const delay = stops.length ? (data.delay ?? stops[0]?.delay) : null;
        renderNextStops(stops, delay);
    } catch (error) {
        console.error('Errore nel caricamento delle prossime fermate:', error);
        ritSpan.textContent = '—';
        ritSpan.style.color = '';
        container.textContent = 'Impossibile caricare le prossime fermate.';
    } finally {
        loading = false;
        if (refreshPending) {
            refreshPending = false;
            loadNextStops();
        }
    }
}

if (tripId) {
    loadNextStops();
} else {
    ritSpan.textContent = '—';
    container.textContent = 'Seleziona una corsa.';
}
