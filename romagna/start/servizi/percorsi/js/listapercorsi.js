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
const container = document.getElementById('res-container');
const basin = params.get('basin');
const routeID = params.get('routeId');

async function loadShapes() {
    if (!basin || !routeID) {
        container.textContent = 'Seleziona un bacino e una linea.';
        return;
    }
    try {
        const url = await getApiUrl();
        const response = await fetch(`${url}/shapeslist/${encodeURIComponent(basin)}/${encodeURIComponent(routeID)}`);
        if (!response.ok && response.status !== 404) throw new Error(`HTTP ${response.status}`);
        const shapes = response.ok ? await response.json() : null;
        if (!shapes?.length) {
            container.textContent = 'Nessun percorso disponibile.';
            return;
        }

        const links = document.createDocumentFragment();
        for (const shape of shapes) {
            const query = new URLSearchParams({ basin, routeId: routeID, shapeId: shape.shape_id });
            const link = document.createElement('a');
            link.className = 'bianco';
            link.href = `percorso.html?${query}`;
            const card = document.createElement('div');
            card.className = 'search-result';
            const title = document.createElement('h3');
            title.style.marginInline = '8px';
            title.append([shape.line, shape.destination].filter(Boolean).join(' - '),
                document.createElement('br'), `(${shape.shape_id})`);
            card.appendChild(title);
            link.appendChild(card);
            links.appendChild(link);
        }
        container.replaceChildren(links);
    } catch (error) {
        console.error('Errore nel caricamento dei percorsi:', error);
        container.textContent = 'Impossibile caricare i percorsi.';
    }
}

loadShapes();
