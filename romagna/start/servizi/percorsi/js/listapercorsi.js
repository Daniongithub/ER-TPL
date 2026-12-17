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


const params = new URLSearchParams(window.location.search);
const container = document.getElementById('res-container');
const basin = params.get('basin');
const routeID = params.get('routeId');

//Elenco percorsi
getApiUrl().then(url => {
    fetch(url + "/shapeslist/" + basin + "/" + routeID)
        .then(response => {
            if (!response.ok) throw new Error("Errore nel caricamento dei dati.");
            return response.json();
        })
        .then(data => {
            data.forEach(element => {
                const result = document.createElement('a');
                const hr = document.createElement('hr');
                hr.setAttribute("class", "solid");
                result.setAttribute("class", "bianco");
                result.setAttribute("href", "percorso.html?basin=" + basin + "&routeId=" + routeID + "&shapeId=" + element.shape_id);
                result.innerHTML = `
                    <div class="search-result"><h3 style="margin-left: 8px;margin-right: 8px;">${element.line} - ${element.destination} <br> (${element.shape_id})</h3>
                `;
                container.appendChild(result);
            });
        })
        .catch(error => console.error('Errore nel caricamento dei dati:', error));
})