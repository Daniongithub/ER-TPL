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


const basinSelect = document.getElementById('basin-select');
const filtersContainer = document.getElementById('filters-container');
const nameButton = document.getElementById('name-button');
const longcodeButton = document.getElementById('longcode-button');
const shortcodeButton = document.getElementById('shortcode-button');
const mapButton = document.getElementById('map-button');
const searchBar = document.getElementById('search-bar');
const resultsContainer = document.getElementById('search-results');

let selectedBasin = "";
let searchMethod = "";
let stops = [];

async function loadStops() {
    //Locks search if we need to get stops
    searchBar.disabled = 'true';
    searchBar.className = 'blocked';
    searchBar.style.display = '';
    //Default search by name
    searchByName();
    resultsContainer.style.display = 'block';
    resultsContainer.textContent = 'Caricamento lista fermate...';
    const baseUrl = await getApiUrl();
    fetch(baseUrl + "/static/stops/" + selectedBasin)
        .then(response => {
            if (!response.ok) { resultsContainer.textContent = "Errore nel caricamento lista fermate."; throw new Error("Errore nel caricamento lista fermate.") }
            return response.json()
        })
        .then(data => {
            stops = data
            searchBar.disabled = ''
            searchBar.className = ''
            resultsContainer.innerHTML = ''
            resultsContainer.style.display = 'none'
            searchBar.focus()
        });
};

//Detect basin selection and spawns buttons
basinSelect.addEventListener('change', async function (event) {
    selectedBasin = basinSelect.value;

    if (selectedBasin == 'RA') {
        filtersContainer.style.display = '';
        nameButton.style.display = '';
        longcodeButton.style.display = '';
        shortcodeButton.style.display = '';
        await loadStops();
    } else {
        nameButton.style.display = 'none';
        longcodeButton.style.display = 'none';
        shortcodeButton.style.display = 'none';
        filtersContainer.style.display = '';
        await loadStops();
        //Default search by name moved to loadStops
    }
});

function searchByName() {
    searchMethod = "name";
    searchBar.style.display = '';
    searchBar.value = '';
    resultsContainer.innerHTML = '';
    nameButton.classList.add("selected");
    //Removes other buttons selection
    longcodeButton.classList.remove("selected");
    shortcodeButton.classList.remove("selected");
    searchBar.focus();
}

function searchByLongCode() {
    searchMethod = "longcode";
    searchBar.style.display = '';
    searchBar.value = '';
    resultsContainer.innerHTML = '';
    longcodeButton.classList.add("selected");
    //Removes other buttons selection
    nameButton.classList.remove("selected");
    shortcodeButton.classList.remove("selected");
    searchBar.focus();
}

function searchByShortCode() {
    searchMethod = "shortcode";
    searchBar.style.display = '';
    searchBar.value = '';
    resultsContainer.innerHTML = '';
    shortcodeButton.classList.add("selected");
    //Removes other buttons selection
    nameButton.classList.remove("selected");
    longcodeButton.classList.remove("selected");
    searchBar.focus();
}

function openMap() {
    window.location.href = `/romagna/start/servizi/mappa/index.html?mode=stops&basin=${selectedBasin}`;
}

searchBar.addEventListener('input', function (event) {
    if (searchBar.value == '') {
        resultsContainer.innerHTML = '';
        resultsContainer.style.display = 'none';
    } else {
        const searchTerm = searchBar.value.trim().toLowerCase();
        search(searchTerm);
    }
})

function getFermatadaBreve(codice) {
    const middle = String(codice).padStart(4, "0");
    return `7${middle}0`;
}

function search(searchTerm) {
    let results = [];

    stops.forEach(stop => {
        if (selectedBasin == 'RA') {
            switch (searchMethod) {
                case "name":
                    if (stop.stop_name.toLowerCase().includes(searchTerm)) {
                        results.push(stop);
                    }
                    break;

                case "longcode":
                    if (stop.stop_code == searchTerm) {
                        results.push(stop);
                    }
                    break;

                case "shortcode":
                    const longCode = getFermatadaBreve(searchTerm);
                    if (stop.stop_code == longCode) {
                        results.push(stop);
                    }
                    break;
            }
        } else {
            if (stop.stop_name.toLowerCase().includes(searchTerm)||stop.stop_code.toLowerCase().includes(searchTerm)) {
                results.push(stop);
            }
        }
    });

    renderResults(results);
}


function renderResults(results) {
    resultsContainer.innerHTML = '';
    resultsContainer.style.display = 'block';
    if (results.length === 0) {
        resultsContainer.innerHTML = '<p>Nessun risultato trovato</p>';
        return;
    }

    results.forEach(item => {
        const div = document.createElement('div');
        const a = document.createElement('a');
        a.className = 'bianco';
        a.href = `fermata.html?code=${item.stop_code}&basin=${item.basin}`;
        a.target = `_blank`;
        div.className = 'search-result';
        div.innerHTML = `
            <div>
                <h3>${item.stop_name}</h3>
                <p>Codice fermata: ${item.stop_code}</p>
            </div>
        `;
        a.appendChild(div);

        resultsContainer.appendChild(a);
    });
}