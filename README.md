# Weather Dashboard - Lodi, Italia

Dashboard meteo responsive per Lodi, Italia, realizzata con HTML, CSS custom e JavaScript (jQuery).

## Funzionalità

- **Dashboard**: meteo attuale (temperatura, percepita, umidità, vento, precipitazioni) e previsioni per i prossimi 5 giorni.
- **Impostazioni**: pagina minimale con link di ritorno alla dashboard.
- **Responsive**: layout mobile-first con breakpoint per tablet e desktop.
- **Interattività**:
  - toggle unità di misura °C / °F
  - card previsioni espandibili al click per i dettagli
  - pulsante di aggiornamento manuale dei dati
- **Dati in tempo reale** dall'API gratuita [Open-Meteo](https://open-meteo.com/) (nessuna API key richiesta), per le coordinate di Lodi (45.3143, 9.5034).

## Stack

- HTML5 / CSS3 (custom, in `css/style.css`)
- JavaScript + [jQuery](https://jquery.com/) (`js/app.js`)
- Nessun build step: sito statico

## Sviluppo locale

Basta servire la cartella con un qualsiasi server statico, ad esempio:

```bash
python3 -m http.server 8000
```

e aprire `http://localhost:8000`.

## Deploy

Sito hostato su GitHub Pages.
