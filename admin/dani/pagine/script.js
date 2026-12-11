const form = document.getElementById("generatore");
const output = document.getElementById("output");
const campi = ["mezzo", "matr", "azienda", "linkAz", "sezione", "linkSez"]
    .map(id => document.getElementById(id));

form.addEventListener("submit", event => {
    event.preventDefault();

    const campoVuoto = campi.find(campo => !campo.value.trim());
    if (campoVuoto) {
        alert("Compila tutti i campi.");
        campoVuoto.focus();
        return;
    }

    const [mezzo, matricole, azienda, linkAzienda, sezione, linkSezione] = campi
        .map(campo => escapeHtml(campo.value.trim()));
    const lucine = Array(41).fill("        <li></li>").join("\n");

    output.textContent = `<!DOCTYPE html>
<html lang="it">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ER-TPL - ${mezzo}</title>
    <link rel="stylesheet" href="/style.css">
    <link rel="stylesheet" href="/lightropes.css">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Titillium+Web:wght@200;300;400;600;700;900&display=swap" rel="stylesheet">
    <link rel="shortcut icon" href="/img/tablogo.png" type="image/x-icon">
</head>
<body>
    <script src="/scripts/ertpl.js"></script>
    <header>
        <nav>
            <ul>
                <li><a href="/index.html">Home</a></li>
                <li><a href="${linkAzienda}">${azienda}</a></li>
                <li><a href="${linkSezione}">${sezione}</a></li>
            </ul>
        </nav>
    </header>
    <!--Lucine di Natale-->
    <ul class="lightrope">
${lucine}
    </ul>
    <h1>${matricole}<br>${mezzo}</h1>
    <p>DESCRIZIONE</p>
    <table class="image-table">
        <tr>
            <td id="" colspan="4"><h2>${matricole}</h2></td>
        </tr>
    </table>
</body>
</html>`;
});
