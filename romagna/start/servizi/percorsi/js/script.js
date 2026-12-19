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


const basinSelect = document.getElementById('basin-select');
const message = document.getElementById('message-p');
const routesContainer = document.getElementById('routes-container');
const sections = {
    urban: 'urbano',
    suburban: 'sub',
    exurban: 'extra',
    school: 'scuola',
    shuttle: 'navette'
};
let activeRequest;

async function loadRoutes() {
    activeRequest?.abort();
    activeRequest = new AbortController();
    const { signal } = activeRequest;
    const basin = basinSelect.value;
    routesContainer.style.display = 'none';
    message.style.display = '';
    message.textContent = 'Caricamento in corso...';

    try {
        const url = await getApiUrl();
        if (signal.aborted) return;
        const response = await fetch(`${url}/static/routes/${encodeURIComponent(basin)}`, { signal });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (signal.aborted) return;

        let hasRoutes = false;
        for (const [category, section] of Object.entries(sections)) {
            const routes = data?.[category] ?? [];
            document.getElementById(`${section}-text-container`).style.display = routes.length ? '' : 'none';
            const container = document.getElementById(`${section}-container`);
            container.replaceChildren(...routes.map(route => routeLink(basin, route)));
            hasRoutes ||= routes.length > 0;
        }
        routesContainer.style.display = hasRoutes ? '' : 'none';
        message.textContent = hasRoutes ? '' : 'Nessuna linea disponibile.';
        message.style.display = hasRoutes ? 'none' : '';
    } catch (error) {
        if (signal.aborted) return;
        console.error('Errore nel caricamento delle linee:', error);
        message.textContent = 'Impossibile caricare le linee.';
    }
}

function routeLink(basin, route) {
    const query = new URLSearchParams({ basin, routeId: route.route_id });
    const link = document.createElement('a');
    link.className = 'bianco';
    link.href = `listapercorsi.html?${query}`;
    const card = document.createElement('div');
    card.className = 'search-result';
    const title = document.createElement('h3');
    title.textContent = route.disp_line || route.route_id;
    card.appendChild(title);
    link.appendChild(card);
    return link;
}

basinSelect.addEventListener('change', loadRoutes);
if (basinSelect.value) loadRoutes();
