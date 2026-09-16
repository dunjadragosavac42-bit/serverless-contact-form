# Serverless Contact Form Code

Ovaj folder sadrži jednostavnu Node.js HTTP funkciju i statičku kontakt formu koja šalje podatke funkciji preko HTTP POST zahteva. Fokus ovog README fajla je samo na strukturi koda, fajlovima i komandama koje se koriste za lokalno pokretanje, testiranje i deployment.

## Struktura foldera

```text
serverless-contact-form/
  index.js
  package.json
  package-lock.json
  .gcloudignore
  public/
    index.html
    style.css
    script.js
```

## Opis fajlova

### `index.js`

Fajl `index.js` sadrži glavnu HTTP funkciju `contactFormHandler`.

Funkcija:

- prima HTTP zahtev;
- dozvoljava samo `POST` metodu;
- obrađuje `OPTIONS` zahtev zbog CORS podrške;
- čita JSON podatke iz tela zahteva;
- očekuje polja `name`, `email` i `message`;
- proverava da li su obavezna polja popunjena;
- proverava osnovni format e-mail adrese;
- vraća JSON odgovor sa uspehom ili listom grešaka.

Funkcija se registruje pomoću biblioteke `@google-cloud/functions-framework`:

```javascript
functions.http('contactFormHandler', (req, res) => {
  // obrada zahteva
});
```

### `package.json`

Fajl `package.json` opisuje Node.js projekat i zavisnosti koje su potrebne za pokretanje funkcije.

Najvažniji deo fajla je `scripts` sekcija:

```json
"scripts": {
  "start": "functions-framework --target=contactFormHandler --port=8080"
}
```

Komanda `npm start` pokreće funkciju lokalno na portu `8080`.

U zavisnostima se koristi:

```json
"@google-cloud/functions-framework"
```

Ova biblioteka omogućava lokalno pokretanje HTTP funkcije i pripremu funkcije za Google Cloud okruženje.

### `.gcloudignore`

Fajl `.gcloudignore` određuje koje fajlove i foldere Google Cloud ne treba da šalje tokom deployment-a.

Primer sadržaja:

```text
node_modules/
.git/
.gitignore
README.md
```

Folder `node_modules` se ne šalje na Google Cloud, jer se zavisnosti instaliraju automatski na osnovu `package.json` i `package-lock.json` fajlova.

### `public/index.html`

Fajl `public/index.html` sadrži HTML strukturu kontakt forme.

Forma sadrži:

- polje za ime i prezime;
- polje za e-mail adresu;
- polje za tekst poruke;
- dugme za slanje;
- prostor za prikaz odgovora funkcije.

Na kraju fajla učitava se JavaScript fajl:

```html
<script src="script.js"></script>
```

### `public/style.css`

Fajl `public/style.css` sadrži stilove za izgled forme.

U njemu su definisani:

- izgled stranice;
- izgled kartice forme;
- stil input i textarea elemenata;
- stil dugmeta;
- izgled poruke za uspešan odgovor;
- izgled poruke za grešku.

Ovaj fajl utiče samo na vizuelni izgled forme.

### `public/script.js`

Fajl `public/script.js` sadrži JavaScript logiku za slanje forme.

Najvažnija promenljiva je:

```javascript
const FUNCTION_URL = 'http://localhost:8080';
```

Tokom lokalnog testiranja koristi se lokalna adresa funkcije. Nakon deployment-a ovu vrednost treba zameniti URL adresom funkcije na Google Cloud-u, na primer:

```javascript
const FUNCTION_URL = 'https://contact-form-function-xxxxx-ew.a.run.app';
```

JavaScript kod:

- preuzima vrednosti iz forme;
- formira JSON objekat;
- šalje HTTP POST zahtev pomoću `fetch()`;
- obrađuje JSON odgovor funkcije;
- prikazuje uspešnu poruku ili greške ispod forme.

## Instalacija zavisnosti

U root folderu projekta pokrenuti:

```bash
npm install
```

Ova komanda instalira sve zavisnosti definisane u `package.json` fajlu.

## Lokalno pokretanje funkcije

Funkcija se pokreće komandom:

```bash
npm start
```

Nakon pokretanja, funkcija je dostupna na adresi:

```text
http://localhost:8080
```

Terminal sa pokrenutom funkcijom treba ostaviti otvoren dok se funkcija testira.

## Lokalno pokretanje forme

Forma se nalazi u folderu `public`.

Može se pokrenuti pomoću VS Code ekstenzije Live Server:

```text
public/index.html -> Open with Live Server
```

Druga opcija je pokretanje lokalnog servera pomoću Python-a:

```bash
cd public
python -m http.server 5500
```

Nakon toga forma je dostupna na adresi:

```text
http://localhost:5500
```

## Testiranje funkcije pomoću forme

Pre testiranja treba proveriti da je u `public/script.js` podešena odgovarajuća adresa funkcije:

```javascript
const FUNCTION_URL = 'http://localhost:8080';
```

Za lokalno testiranje funkcija mora biti pokrenuta komandom:

```bash
npm start
```

Nakon toga se forma popunjava u browseru i šalje klikom na dugme za slanje.

Primer ispravnog unosa:

```text
Ime i prezime: Petar Petrović
E-mail adresa: petar@example.com
Poruka: Test poruka.
```

Očekivani rezultat je prikaz poruke o uspešnom prijemu.

Primer neispravnog unosa:

```text
Ime i prezime: Petar Petrović
E-mail adresa: petar
Poruka:
```

Očekivani rezultat je prikaz validacionih grešaka.

## Testiranje funkcije pomoću `curl`

Uspešan POST zahtev:

```bash
curl -X POST http://localhost:8080 \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Petar Petrović\",\"email\":\"petar@example.com\",\"message\":\"Test poruka.\"}"
```

Neuspešan POST zahtev:

```bash
curl -X POST http://localhost:8080 \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Petar Petrović\",\"email\":\"petar\",\"message\":\"\"}"
```

Testiranje nedozvoljene metode:

```bash
curl -X GET http://localhost:8080
```

Očekivani odgovor za `GET` zahtev je poruka da je dozvoljena samo `POST` metoda.

## Deployment komanda

Deployment funkcije može se izvršiti iz root foldera projekta komandom:

```bash
gcloud run deploy contact-form-function \
  --source . \
  --function contactFormHandler \
  --base-image nodejs24 \
  --region europe-west1 \
  --allow-unauthenticated
```

Nakon uspešnog deployment-a dobija se URL funkcije.

URL se može ponovo prikazati komandom:

```bash
gcloud run services describe contact-form-function \
  --region europe-west1 \
  --format="value(status.url)"
```

Dobijeni URL treba upisati u `public/script.js` u promenljivu `FUNCTION_URL`.

## Čitanje logova

Poslednji logovi funkcije mogu se prikazati komandom:

```bash
gcloud run services logs read contact-form-function \
  --region europe-west1 \
  --limit 20
```

Logovi se koriste za proveru da li je funkcija primila zahtev i izvršila obradu.

## Napomena o poverljivim podacima

U trenutnoj verziji koda ne koriste se API ključevi, tokeni, lozinke ili drugi poverljivi podaci.

Ako bi se kod proširivao dodatnim servisima, poverljive vrednosti ne treba upisivati direktno u kod. Umesto toga treba koristiti environment variables ili odgovarajući mehanizam za upravljanje tajnama u cloud okruženju.
