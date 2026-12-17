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
const id = params.get('tripId');
const codiceSpan = document.getElementById('codice-span');
const ritSpan = document.getElementById('ritardo-span');

//SSE
let backend = null;
function connectBackend(url) {
    if (typeof EventSource === 'undefined') return;
    const eventsUrl = url + '/events';
    if (backend?.url === eventsUrl) return;
    backend?.close();
    backend = new EventSource(eventsUrl);
    backend.addEventListener('vehicle_positions', caricadati);
}

//Displays trip id
codiceSpan.innerHTML = id;

function caricadati() {
    getApiUrl().then(url => {
        connectBackend(url)
        const urlBackend = `${url}/nextstops/${id}`;
        fetch(urlBackend)
            .then(response => {
                if (!response.ok) throw new Error("Errore di risposta nel caricamento dei dati, probabilmente il server API è offline.");
                return response.json();
            })
            .then(data => {
                const container = document.getElementById('tabella-container');
                container.innerHTML = '';

                if (data.stops == null) {
                    throw new Error("NO_ARRIVAL_DATA");
                }

                //Testo ritardo
                if (data.delay > 0) {
                    ritSpan.setAttribute("style", "color:rgba(255, 50, 50, 1);")
                    ritSpan.innerHTML = "+" + data.delay;
                } else {
                    ritSpan.setAttribute("style", "color:green;")
                    ritSpan.innerHTML = data.delay;
                }
                data.stops.forEach(element => {
                    // Creo tabella
                    const table = document.createElement('table');

                    // Intestazione
                    const thead = document.createElement('thead');
                    thead.innerHTML = `
                        <tr>
                            <th style="text-align:center;" colspan="2"><a href="/romagna/start/servizi/fermate/fermata.html?code=${element.stop_code}" class="bianco">${element.stop_name}</a></th>
                        </tr>
                    `;
                    table.appendChild(thead);
                    // Corpo tabella
                    const tbody = document.createElement('tbody');
                    var tr = document.createElement('tr');
                    tr.innerHTML = `
                        <tr>
                            <td class="uguale">Orario previsto:</td>
                            <td class="uguale">${element.planned_arrival}</td>
                        </tr>
                    `;
                    tbody.appendChild(tr);
                    var tr = document.createElement('tr');
                    tr.innerHTML = `
                        <tr>
                            <td class="uguale">Orario in tempo reale:</td>
                            <td class="uguale">${element.arrival_time}</td>
                        </tr>
                    `;
                    tr.className = "even";
                    tbody.appendChild(tr);
                    var tr = document.createElement('tr');
                    tr.innerHTML = `
                        <tr>
                            <td class="uguale">Codice fermata:</td>
                            <td class="uguale">${element.stop_code}</td>
                        </tr>
                    `;
                    tbody.appendChild(tr);
                    var tr = document.createElement('tr');
                    tr.innerHTML = `
                        <tr>
                            <td class="uguale">Ritardo:</td>
                            <td class="uguale">${element.delay}</td>
                        </tr>
                    `;
                    tr.className = "even";
                    tbody.appendChild(tr);
                    table.appendChild(tbody);
                    container.appendChild(table);
                });
            })
            .catch(err => {
                if (err.message != "NO_ARRIVAL_DATA") {
                    console.error('Errore nel caricamento dati:', err);
                    document.getElementById('tabella-container').textContent = "Errore nella sintassi dei dati ricevuti.";
                } else {
                    document.getElementById('tabella-container').textContent = "Nessun dato disponibile per questa corsa.";
                }
            });
    })
}

caricadati();