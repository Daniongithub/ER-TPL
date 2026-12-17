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
const id = params.get('id');

var httpcode;

const container = document.getElementById('tabella-container');

//Sets stop name
const numero_span = document.getElementById('numero-span');
numero_span.textContent = id;

function caricadati() {
    getApiUrl().then(url => {
        fetch(url + "/vehicleinfo/" + id)
            .then(response => {
                httpcode = response.status;
                if (!response.ok && httpcode != 404) throw new Error("Errore di risposta nel caricamento dei dati, probabilmente il server API è offline.");
                if (httpcode == 404) {
                    container.innerHTML = "<strong>Il veicolo non è operativo o non comunica dati.</strong>";
                    throw new Error("Vehicle not found");
                }
                return response.json();
            })
            .then(data => {
                container.innerHTML = '';
                // Creo tabella
                const table = document.createElement('table');

                // Intestazione
                const thead = document.createElement('thead');
                thead.innerHTML = `
                    <tr>
                        <th class="linea" colspan="2" style="text-align:center;">Informazioni veicolo:</th>
                    </tr>
                `;
                table.appendChild(thead);

                // Corpo tabella
                const tbody = document.createElement('tbody');
                var tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td class="uguale">Linea:</td>
                        <td class="uguale">${data.line}</td>
                    </tr>
                `;
                tbody.appendChild(tr);
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Direzione:</td>
                        <td>${data.destination}</td>
                    </tr>
                `;
                tr.className = "even"
                tbody.appendChild(tr);
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Tipo linea:</td>
                        <td>${data.line_type}</td>
                    </tr>
                `;
                tbody.appendChild(tr);
                //Ritardo col +
                if (data.delay > 0) {
                    data.delay = "+" + data.delay;
                }
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Ritardo/Anticipo: (+/-)</td>
                        <td>${data.delay}</td>
                    </tr>
                `;
                tr.className = "even"
                tbody.appendChild(tr);
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Numero mezzo:</td>
                        <td>${data.vehicle}</td>
                    </tr>
                `;
                tbody.appendChild(tr);
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Modello:</td>
                        <td>${data.model}</td>
                    </tr>
                `;
                tr.className = "even"
                tbody.appendChild(tr);
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Targa:</td>
                        <td>${data.plate_num}</td>
                    </tr>
                `;
                tbody.appendChild(tr);
                //Si o no pedana
                if (data.ramp == 1) {
                    data.ramp = "Sì";
                } else {
                    data.ramp = "No";
                }
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Pedana?:</td>
                        <td>${data.ramp}</td>
                    </tr>
                `;
                tr.className = "even"
                tbody.appendChild(tr);
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Prossima fermata:</td>
                        <td><a href="/seta/servizi/cercaorario/fermata.html?code=${data.stop_code}" class="bianco">${data.next_stop}</a></td>
                    </tr>
                `;
                tbody.appendChild(tr);
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Tabella oraria N°:</td>
                        <td>${data.vehicle_table}</td>
                    </tr>
                `;
                tr.className = "even"
                tbody.appendChild(tr);
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Codice percorso:</td>
                        <td><a href="/seta/servizi/percorsi/percorso.html?routecode=${data.route_code}&routenum=${data.official_service}" class="bianco">${data.route_code}</a></td>
                    </tr>
                `;
                tbody.appendChild(tr);
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Codice corsa:</td>
                        <td><a href="/seta/servizi/percorsi/prossimefermate.html?journeycode=${data.journey_code}" class="bianco">${data.journey_code}</a></td>
                    </tr>
                `;
                tr.className = "even"
                tbody.appendChild(tr);
                //Colore sfondo conta passeggeri (NON FUNZIONA LATO SETA)
                /*
                if(bus.num_passeggeri<=bus.posti_totali/4){
                    tr = document.createElement('tr');
                    tr.innerHTML = `
                        <tr>
                            <td class="bus-card-green">Numero passeggeri a bordo:</td>
                            <td class="bus-card-green">${bus.num_passeggeri}</td>
                        </tr>
                    `;
                }else if(bus.num_passeggeri<=bus.posti_totali/1.8){
                    tr = document.createElement('tr');
                    tr.innerHTML = `
                        <tr>
                            <td class="bus-card-yellow">Numero passeggeri a bordo:</td>
                            <td class="bus-card-yellow">${bus.num_passeggeri}</td>
                        </tr>
                    `;
                }else{
                    tr = document.createElement('tr');
                    tr.innerHTML = `
                        <tr>
                            <td class="bus-card-red">Numero passeggeri a bordo:</td>
                            <td class="bus-card-red">${bus.num_passeggeri}</td>
                        </tr>
                    `;
                }if(bus.num_passeggeri==null){
                    tr = document.createElement('tr');
                    tr.innerHTML = `
                        <tr>
                            <td>Numero passeggeri a bordo:</td>
                            <td>Non disponibile</td>
                        </tr>
                    `;
                }
                tbody.appendChild(tr);
                */
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Numero posti totali (in piedi + sedili):</td>
                        <td>${data.total_room}</td>
                    </tr>
                `;
                tbody.appendChild(tr);
                tr = document.createElement('tr');
                tr.innerHTML = `
                    <tr>
                        <td>Posizione:</td>
                        <td><a href="https://wimb.setaweb.it/qm/index.html?id=${data.vehicle}">GPS</a></td>
                    </tr>
                `;
                tr.className = "even"
                tbody.appendChild(tr);
                //ERRORS
                if (data == undefined) {} else {
                    table.appendChild(tbody);
                    container.appendChild(table);
                }
            })
            .catch(err => {
                console.error('Errore nel caricamento dati:', err);
                if (httpcode == 404) { return; }
                //Errore di connessione
                if (httpcode >= "300") {
                    document.getElementById('tabella-container').textContent = "Impossibile raggiungere l'API. (Codice HTTP:" + httpcode + ")";
                    return;
                } 
                if (err.message == "NetworkError when attempting to fetch resource.") {
                    document.getElementById('tabella-container').textContent = "Impossibile raggiungere l'API.";
                    return;
                }
                if (err.message == "Vehicle not found") {
                    //Errore già gestito sopra
                    return;
                }
                document.getElementById('tabella-container').textContent = 'Errore nella sintassi dei dati ricevuti.';
            });
    })
}

if (id == "" || id == undefined) {
    document.getElementById('tabella-container').textContent = "Non hai inserito l'id del mezzo nell'URL.";
} else {
    caricadati();

    setInterval(caricadati, 30000);
}