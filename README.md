# ormsjo.com

Webbplatsen för byn **Västra Ormsjö** i Dorotea kommun: byns historia,
kapellet, konstverket _Återkallelse_, ormsjödialekten, gamla fotografier,
gästboken och information om byn.

🌐 https://www.ormsjo.com

## Så fungerar sidan

Sidan består av vanliga HTML-filer, så den är lätt att flytta, ändra eller
bygga om helt. Varje sida är en egen fil, och det som står i filen är det som
visas. Ändringar som sparas här publiceras automatiskt på ormsjo.com efter
någon minut.

På GitHub kan du ändra en fil direkt i webbläsaren: öppna filen → ✏️ →
_Commit changes_. Har du inte behörighet blir ändringen ett förslag (en _pull
request_) som någon med behörighet godkänner.

## Ändra en sida

- **Text:** står mellan `<main class="content" id="content">` och `</main>` i
  sidans `.html`-fil. Adressen visar vilken fil det är: `/historia/skolan` →
  `historia/skolan.html`.
- **Foton:** ligger i `bilder/`, i mappar som följer sidorna. Fotona till
  `historia/skolan.html` ligger i `bilder/historia/skolan/`. Små förhandsbilder
  ligger i undermappen `thumbs/` med samma filnamn som den stora bilden.
- **Utseende** (färger, typsnitt, mobil): bara i `css/main.css`. Där står också
  hur sidornas byggstenar (rubriker, fotorader, kort) skrivs.
- **Filnamn:** små bokstäver, bindestreck mellan orden och inga å/ä/ö.
  Adresserna besökarna ser kan ändå ha å/ä/ö, de styrs av `_redirects`.

## Menyn

Menyn finns i varje sida och är exakt likadan överallt, mellan
`<!-- MENY` och `<!-- /MENY -->`. Vill du ändra den: gör ändringen i en sida
och ersätt sedan det gamla blocket med det nya i alla `.html`-filer, med sök
och ersätt i flera filer (finns t.ex. i VS Code).

Vilken undermeny som visas på en sida styrs av klassen i `<body>`, t.ex.
`<body class="section-historia">`.

## Ny sida

1. Kopiera en liknande sida. Ändra `<title>` och innehållet i `<main>`.
2. Lägg till en rad i `_redirects` så att sidan får en adress.
3. Lägg in sidan i menyn om den ska synas där.

## Gästboken

Nya inlägg sparas i **Netlify Forms**. Varje nytt inlägg startar en ny
publicering, och då lägger `build-guestbook.js` in inläggen överst i
`gastbok/gastbok.html`. Äldre inlägg finns på `gastbok/sida-2.html` …
`sida-23.html`.

- **Ta bort ett inlägg:** markera det som spam under _Forms_ i Netlify. Det
  försvinner vid nästa publicering.
- Ändra inte formulärets namn (`gastbok`), fälten eller raderna
  `<!--POSTS-->` och `<!--/POSTS-->`. Skriptet och Netlify letar efter dem.

Flyttas sidan till ett nytt Netlify-konto behöver gästboken tre inställningar
där: _Forms_ → **Enable form detection**, miljövariabeln
**`NETLIFY_API_TOKEN`**, och en **build hook** som startas av en _outgoing
webhook_ under _Forms_ → _Notifications_.

## Bidra

Hittat ett fel, eller har du något att lägga till i byns historia? Föreslå en
ändring här på GitHub eller mejla **info@ormsjo.com**.

Genom att bidra godkänner du att Ormsjödalens ekonomiska förening får använda,
ändra och publicera ditt bidrag på sidan och framtida versioner av den.

## Upphovsrätt

© Ormsjödalens ekonomiska förening. Fotografierna tillhör de som har tagit dem.
Fråga gärna innan du använder texter eller foton på annat håll.
