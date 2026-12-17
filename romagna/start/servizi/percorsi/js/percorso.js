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
const basin = params.get('basin');
const routeID = params.get('routeId');
const shapeID = params.get('shapeId');
const codiceSpan = document.getElementById('codice-span');
const destSpan = document.getElementById('destinazione-span');
const mapContainer = document.getElementById('map-container');

//Displays shape id
codiceSpan.textContent = shapeID;

function caricadati() {
    getApiUrl().then(url => {
        const urlBackend = `${url}/routestops/${basin}/${shapeID}`;
        fetch(urlBackend)
            .then(response => {
                if (!response.ok) throw new Error("Errore di risposta nel caricamento dei dati, probabilmente il server API è offline.");
                return response.json();
            })
            .then(data => {
                item = data;
                //Mappa
                if (item != null) {
                    const mapIFR = document.createElement('iframe');
                    mapIFR.src = "/romagna/start/servizi/mappa/index.html?mode=shapes&basin=" + basin + "&shapeId=" + shapeID;
                    mapIFR.height = "600px";
                    mapContainer.appendChild(mapIFR);

                    //Bottone fullscreen
                    const fullscreenA = document.createElement('a');

                    fullscreenA.href = "/romagna/start/servizi/mappa/index.html?mode=shapes&basin=" + basin + "&shapeId=" + shapeID;
                    fullscreenA.textContent = "Espandi a tutto schermo";

                    mapContainer.appendChild(fullscreenA);
                }

                const container = document.getElementById('tabella-container');
                container.innerHTML = '';
                // Creo tabella
                const table = document.createElement('table');

                // Intestazione
                const thead = document.createElement('thead');
                thead.innerHTML = `
                    <tr>
                        <th class="linea" style="text-align:center;">Nome:</th>
                        <th class="linea" style="text-align:center;">Codice:</th>
                    </tr>
                `;
                table.appendChild(thead);

                // Corpo tabella
                const tbody = document.createElement('tbody');
                data.forEach((item, idx) => {
                    const element = item;
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <tr>
                            <td class="uguale cursor-pointer" onclick="window.location.href='/romagna/start/servizi/fermate/fermata.html?code=${item.stop_code}&basin=${basin}'">${item.stop_name}</td>
                            <td class="uguale cursor-pointer" onclick="window.location.href='/romagna/start/servizi/fermate/fermata.html?code=${item.stop_code}&basin=${basin}'">${item.stop_code}</td>
                        </tr>
                    `;
                    if (idx % 2 != 0) {
                        tr.className = "even"
                    }
                    tbody.appendChild(tr);

                });
                //Sets destination (last stop)
                fetch(url + "/shapeslist/" + basin + "/" + routeID)
                    .then(response => {
                        if (!response.ok) throw new Error("Errore di risposta nel caricamento dei dati, probabilmente il server API è offline.");
                        return response.json();
                    })
                    .then(data => {
                        data.forEach(element => {
                            if (element.shape_id == shapeID) {
                                destSpan.innerHTML = "<strong>" + element.line + "</strong>" + " - " + "<strong>" + element.destination + "</strong>";
                            }
                        })
                    })
                    .catch(err => {
                        console.error('Errore nel caricamento dati:', err);
                        document.getElementById('tabella-container').textContent = "Errore nella sintassi dei dati ricevuti.";
                    });
                table.appendChild(tbody);
                container.appendChild(table);
            })
            .catch(err => {
                if (item == null) {
                    document.getElementById('tabella-container').textContent = "Percorso non trovato.";
                } else {
                    console.error('Errore nel caricamento dati:', err);
                    document.getElementById('tabella-container').textContent = "Errore nella sintassi dei dati ricevuti.";
                }
            });
    })
}

caricadati();