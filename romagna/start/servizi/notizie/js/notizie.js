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


const newsContainer = document.getElementById('news-container');

//lets
const trimCh = 46;
const forceTrimCh = 52;

newsContainer.innerHTML = "<p>Caricamento notizie...</p>";
getApiUrl().then(url => {
    fetch(url + "/rss/feed")
        .then(response => {
            if (!response.ok) {
                newsContainer.innerHTML = "<p>Impossibile raggiungere l'API.</p>";
                throw new Error("Errore nel caricamento dei dati.", response.status);
            }
            return response.json();
        }).then(data => {
            newsContainer.innerHTML = "";
            data.items.forEach(element => {
                let div = document.createElement('div');
                div.setAttribute("class", "news-card");
                let a = document.createElement('a');
                let h3 = document.createElement('h3');
                let p = document.createElement('p');
                let span = document.createElement('span');

                if (data.title.includes("Info")) {
                    span.textContent = "Infobus";
                } else {
                    span.textContent = "News";
                }
                p.textContent = formatShortDate(element.published) + " - ";
                p.appendChild(span);

                //Very roughly cuts title to prevent overflow from the card
                const trimmedTitle = trimTitle(element.title);
                h3.textContent = trimmedTitle;

                //Link creation
                const link = "/romagna/start/servizi/notizie/notizia.html?link=" + encodeURIComponent(element.link);
                a.setAttribute("href", link);
                a.appendChild(p);
                a.appendChild(h3);
                div.appendChild(a);
                newsContainer.appendChild(div);
            });
        })
})

function trimTitle(title) {
    if (title.length < forceTrimCh) {
        return title;
    }
    const nextSpace = charsBeforeSpace(title);
    if (forceTrimCh > nextSpace) {
        return title.slice(0, nextSpace) + "...";
    }
    return title.slice(0, forceTrimCh) + "...";

    function charsBeforeSpace(title) {
        for (let i = trimCh; i < title.length; i++) {
            if (title.charAt(i) == " ") {
                return i;
            }
        }
    }
}

function formatShortDate(dateString) {
    const date = new Date(dateString);

    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();

    return `${day}/${month}/${year}`;
}