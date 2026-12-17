const API_ENDPOINT = "https://ertpl-ha.cfw.serverissimo.com/seta";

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
const id = params.get('routecode');
const num = params.get('routenum');
const codiceSpan = document.getElementById('codice-span');
const destSpan = document.getElementById('destinazione-span');
const existP = document.getElementById('esiste-p');
const mapContainer = document.getElementById('map-container');

//Short id per mappa
const shortId = id.split('-')[2];

//Displays route code
codiceSpan.textContent = id;

function caricadati() {
    var item = [];
    getApiUrl().then(url => {
        const urlBackend = `${url}/routestops/${id}`;
        const baseURL = url;
        fetch(urlBackend)
            .then(response => {
                if (!response.ok) throw new Error("Errore di risposta nel caricamento dei dati, probabilmente il server API è offline.");
                return response.json();
            })
            .then(data => {
                item = data;
                //Display testo esiste o no + mappa se esiste
                if (item.still_exists == true) {
                    existP.setAttribute("class", "green-bold");
                    existP.innerHTML = "Questo percorso esiste ancora";

                    //Mappa
                    const mapIFR = document.createElement('iframe');
                    mapIFR.src = baseURL + "/routemap/" + shortId;
                    mapIFR.height = "600px";
                    mapContainer.appendChild(mapIFR);

                    //Bottone fullscreen
                    const fullscreenA = document.createElement('a');

                    fullscreenA.href = baseURL + "/routemap/" + shortId;
                    fullscreenA.textContent = "Espandi a tutto schermo";

                    mapContainer.appendChild(fullscreenA);
                } else if (item.stops !== null) {
                    //È possibile che sia undefined se il percorso non è memorizzato
                    existP.setAttribute("class", "red-bold");
                    existP.innerHTML = "Questo percorso non esiste più"
                    //No mappa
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
                item.stops.forEach((item, idx) => {
                    const element = item;
                    const tr = document.createElement('tr');
                    tr.innerHTML = `
                        <tr>
                            <td class="uguale cursor-pointer" onclick="window.location.href='/seta/servizi/cercaorario/fermata.html?code=${item.code}'">${item.name}</td>
                            <td class="uguale cursor-pointer" onclick="window.location.href='/seta/servizi/cercaorario/fermata.html?code=${item.code}'">${item.code}</td>
                        </tr>
                    `;
                    if (idx % 2 != 0) {
                        tr.className = "even"
                    }
                    tbody.appendChild(tr);
                    if (element.is_last) {
                        destSpan.innerHTML = element.name.toUpperCase();
                    }
                });
                table.appendChild(tbody);
                container.appendChild(table);
            })
            .catch(err => {
                if (item.stops == null) {
                    document.getElementById('tabella-container').textContent = "Percorso non trovato.";
                } else {
                    console.error('Errore nel caricamento dati:', err);
                    document.getElementById('tabella-container').textContent = "Errore nella sintassi dei dati ricevuti.";
                }
            });
    })
}

caricadati();