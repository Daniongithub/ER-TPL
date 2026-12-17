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


const searchBar = document.getElementById('search-bar');
const stopCodeBar = document.getElementById('stop-code-bar');
const resultsContainer = document.getElementById('results-container');
const quickContainer = document.getElementById('quick-container');
const quickStopsContainer = document.getElementById('quick-stops-container');
const comeLeggere = document.getElementById('comeleggere-p');

var searching = false;
var oldTerm;
var allresults = [];

const defaultQuickStopLinks = Array.from(quickStopsContainer.children);

function renderQuickStops() {
    const selectedStops = loadQuickStops();
    const links = Array.from(selectedStops, ([code, name]) => {
        const link = document.createElement('a');
        link.className = 'search-result bianco';
        link.href = quickStopUrl(code);
        link.append(createQuickStopDetails(code, name));
        return link;
    });
    quickStopsContainer.replaceChildren(...(links.length > 0 ? links : defaultQuickStopLinks));
}

renderQuickStops();
window.addEventListener('storage', event => {
    if (event.key === QUICK_STOPS_KEY || event.key === null) {
        renderQuickStops();
    }
});

getApiUrl().then(url => {
    fetch(url + "/stops")
        .then(response => {
            if (!response.ok) throw new Error("Errore nel caricamento dei dati.");
            return response.json();
        })
        .then(data => {
            allresults = data;
            if (searching) {
                search(oldTerm);
            }
        })
        .catch(error => console.error('Errore nel caricamento dei dati:', error));
})

searchBar.addEventListener('input', () => {
    if (searchBar.value == '') {
        resultsContainer.innerHTML = '';
        quickContainer.style.display = '';
        comeLeggere.style.display = '';
    } else {
        const searchTerm = searchBar.value.trim().toLowerCase();
        stopCodeBar.value = ''
        search(searchTerm);
    }
});

stopCodeBar.addEventListener('input', () => {
    var code = "MO" + stopCodeBar.value.trim().toUpperCase();
    resultsContainer.innerHTML = '';
    quickContainer.style.display = 'none';
    comeLeggere.style.display = 'none';
    searchBar.value = ''

    const div = document.createElement('div');
    const a = document.createElement('a');
    a.className = 'bianco';
    a.href = `fermata.html?code=${code}`;
    div.className = 'search-result';
    div.innerHTML = `
        <div>
            <h3>${code}</h3>
            <p>Codice fermata: ${code}</p>
        </div>
    `;
    a.appendChild(div);

    resultsContainer.appendChild(a);
    if (stopCodeBar.value == '') {
        resultsContainer.innerHTML = '';
        quickContainer.style.display = '';
        comeLeggere.style.display = '';
    }
});

function renderResults(results) {
    resultsContainer.innerHTML = '';
    quickContainer.style.display = 'none';
    comeLeggere.style.display = 'none';
    if (results.length === 0) {
        resultsContainer.innerHTML = '<p>Nessun risultato trovato</p>';
        return;
    }

    results.forEach(item => {
        const div = document.createElement('div');
        const a = document.createElement('a');
        a.className = 'bianco';
        a.href = `fermata.html?code=${item.code}`;
        div.className = 'search-result';
        div.innerHTML = `
            <div>
                <h3>${item.name}</h3>
                <p>Codice fermata: ${item.code}</p>
            </div>
        `;
        a.appendChild(div);

        resultsContainer.appendChild(a);
    });
}

function search(searchTerm) {
    //Filters taking first elements as the one starting with the letters in the search term
    searching = true;
    oldTerm = searchTerm;
    const filtered = allresults
        .filter(item =>
            item.name.toLowerCase().includes(searchTerm)
        )
        .sort((a, b) => {
            const aName = a.name.toLowerCase();
            const bName = b.name.toLowerCase();

            const aIndex = aName.indexOf(searchTerm);
            const bIndex = bName.indexOf(searchTerm);

            return aIndex - bIndex;
        });
    renderResults(filtered);
}
