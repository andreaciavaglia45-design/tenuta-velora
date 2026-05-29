# Tenuta Velora

Sito portfolio custom per una cantina vinicola premium italiana immaginaria. Il progetto è costruito in Astro con HTML semantico, CSS moderno, JavaScript leggero e contenuti dinamici da file JSON.

Tenuta Velora non include e-commerce: il focus è su brand positioning, racconto editoriale, collezione vini, ospitalità in cantina e richiesta contatto.

## Stack

- Astro
- HTML semantico
- CSS moderno e responsive
- JavaScript leggero per menu, reveal on scroll, navbar e accordion mobile
- Dati strutturati in JSON
- Build statica pronta per Vercel

## Pagine

- Homepage
- La Tenuta
- I Vini
- Scheda dinamica per ogni vino
- Esperienze
- Territorio
- Journal
- Articolo dinamico Journal
- Contatti
- Case Study Portfolio
- Pagina 404
- Sitemap XML
- Robots.txt

## Struttura

```text
tenuta-velora/
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   └── images/
├── scripts/
│   └── generate-placeholders.mjs
├── src/
│   ├── components/
│   ├── data/
│   │   ├── experiences.json
│   │   ├── journal.json
│   │   ├── site.json
│   │   └── wines.json
│   ├── layouts/
│   ├── pages/
│   └── styles/
├── astro.config.mjs
├── package.json
└── README.md
```

## Installazione locale

```bash
npm install
npm run dev
```

Il sito sarà disponibile all'indirizzo mostrato dal terminale, di solito `http://localhost:4321`.

## Build di produzione

```bash
npm run build
npm run preview
```

Il comando di build esegue anche `astro check` per validare il progetto.

## Deploy su Vercel

1. Carica la cartella `tenuta-velora` su GitHub.
2. Crea un nuovo progetto su Vercel e collega il repository.
3. Vercel rileverà Astro automaticamente.
4. Usa queste impostazioni:

```text
Framework Preset: Astro
Build Command: npm run build
Output Directory: dist
Install Command: npm install
```

Aggiorna `site` in `astro.config.mjs` e l'URL in `src/data/site.json` con il dominio reale prima della pubblicazione definitiva.

## Gestione contenuti

I contenuti principali sono in `src/data`:

- `wines.json`: schede vini, dati tecnici, degustazione e abbinamenti.
- `experiences.json`: esperienze visitabili e cosa includono.
- `journal.json`: articoli completi, categorie, autore e SEO.
- `site.json`: dati generali della tenuta.

Le pagine dinamiche vengono generate da:

- `src/pages/i-vini/[slug].astro`
- `src/pages/journal/[slug].astro`

## Asset placeholder

Le immagini in `public/images` sono PNG generati localmente con `scripts/generate-placeholders.mjs`. Sono pensati come placeholder coerenti con la direzione visiva del progetto e possono essere sostituiti con fotografie reali senza cambiare la struttura delle pagine.

Per rigenerarli:

```bash
npm run generate:images
```

## SEO e accessibilità

Il progetto include:

- Meta title e description per ogni pagina.
- Open Graph e Twitter Card.
- Sitemap XML generata da dati e route principali.
- `robots.txt`.
- Heading hierarchy ordinata.
- Link "Salta al contenuto".
- Focus visibile.
- Alt text sulle immagini.
- HTML semantico per sezioni, articoli, navigazione e footer.

## Note portfolio

Presenta Tenuta Velora come un concept premium per wine branding e hospitality, non come template generico. I punti più forti da mostrare sono:

- Direzione visiva luxury naturale.
- Architettura Astro pulita e pronta per Vercel.
- Contenuti italiani credibili, già scritti in tono editoriale.
- Dati strutturati come CMS simulato.
- Schede dinamiche per vini e Journal.
- Performance e SEO curati senza dipendenze inutili.

Possibili evoluzioni per una versione cliente:

- Shooting fotografico reale.
- CMS headless come Sanity, Storyblok o Contentful.
- Form serverless su Vercel.
- Analytics privacy-first.
- Area trade riservata per schede tecniche e materiali stampa.
