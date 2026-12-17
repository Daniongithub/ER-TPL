const MEZZI_API_ENDPOINT = "https://ertpl-ha.cfw.serverissimo.com/mezzi";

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

const searchBar = document.getElementById('searchBar');
const productsContainer = document.getElementById('bus-container');
const buttons = document.getElementById('buttons');

let allProducts = [];
window.onbeforeunload = searchBar.value = "";

//const url = '/scripts/startbus.json';
//const url = "https://dbiface.serverissimo.com/api/start/mezzi";
getApiUrl().then(url => {
    fetch(url + "/list/START")
        .then(response => {
            if (!response.ok) throw new Error("Errore nel caricamento dei dati.");
            return response.json();
        })
        .then(data => {
            allProducts = data;
        })
        .catch(error => console.error('Errore nel caricamento dei dati:', error));
});

searchBar.addEventListener('input', () => {
    if (searchBar.value == '') {
        productsContainer.innerHTML = ' ';
        buttons.style.display = "";
        return;
    }
    buttons.style.display = "none";
    const searchTerm = searchBar.value.toLowerCase();
    const filtered = allProducts.filter(bus =>
        bus.number.toLowerCase().includes(searchTerm)
    );
    renderProducts(filtered);
});

function renderProducts(products) {
    productsContainer.innerHTML = '';
    products.forEach(bus => {
        const div = document.createElement('div');
        div.className = 'product-card';
        div.innerHTML = `
            <a href="${bus.page_link}">
                <h3>${bus.number}</h3>
                <p>${bus.model}</p>
                <p>${bus.sector} (${bus.basin})</p>
            </a>
        `;
        productsContainer.appendChild(div);
    });
}