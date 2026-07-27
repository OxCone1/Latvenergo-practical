# Latvenergo praktiskais uzdevums

Datu vizualizācija reāllaikā: Node.js backends ik pēc 10 sekundēm ģenerē jaunu vērtību, saglabā to SQLite datubāzē un nosūta pa WebSocket uz Vue 3 frontend lietotni, kas to attēlo grafikā.

## Prasības

- Node.js 22.18+ vai 24.12+ (aizmugursistēma izmanto iebūvēto `node:sqlite` moduli)

## Palaišana

Backends:

```bash
cd backend && npm install && npm start
```

Darbojas uz `http://localhost:3000` (HTTP un WebSocket uz viena porta).

Frontends:

```bash
cd frontend && npm install && npm run dev
```

Darbojas uz `http://localhost:5173`.

## Kā tas darbojas

**Backend** (`backend/`)

- `generator.js` — ģenerē vērtību diapazonā 0–100; katra jaunā vērtība atšķiras ne vairāk kā par 30% no iepriekšējās.
- `storage.js` — SQLite glabāšana, saglabā tikai pēdējos 15 datu punktus.
- `server.js` — Express un `ws`. Ik pēc 10 s ģenerē punktu, saglabā to un izsūta `{ value, timestamp }` visiem pieslēgtajiem klientiem.
- `GET /api/datapoints` — atgriež saglabāto vēsturi hronoloģiskā secībā.
- `config.js` — visi iestatījumi (ports, intervāls, vērtību diapazons, novirze, ierakstu limits, datubāzes ceļš).

**Frontend** (`frontend/`)

- `composables/useDataSocket.js` — ielādē vēsturi caur REST, tad pieslēdzas WebSocket; savienojuma zuduma gadījumā automātiski atjauno to ik pēc 3 s.
- `components/DataChart.vue` — ECharts līniju grafiks ar pēdējiem 15 punktiem.
- `App.vue` — grafiks, savienojuma statuss un pēdējās atjaunošanas laiks.
- `src/config.js` — adreses maināmas ar `VITE_WS_URL` / `VITE_API_URL`.

## Izpildītie uzdevumi

Izpildīts gan pamata, gan papildu uzdevums.

**Pamatuzdevums — vērtību ģenerēšana un attēlošana reāllaikā**

- Backend: izpildīts
- Frontend: izpildīts

**Papildu uzdevums — datu saglabāšana un atjaunošana**

- Backend: izpildīts
- Frontend: izpildīts

## Piezīmes

- Dati saglabājas pēc backenda restarta — vēsture tiek nolasīta no SQLite, un nākamā vērtība turpinās no pēdējās saglabātās.
- Datubāzes fails tiek izveidots automātiski: `backend/data/datapoints.db` (git ignorēts).

## Zars `adjusted`

Ieteicams apskatīt arī zaru `adjusted` — tajā ir papildu uzlabojumi:

```bash
git checkout adjusted
```

Atšķirības no `master`:

- **Vēsturisko un jauno datu nodalīšana.** No datubāzes ielādētie punkti tiek marķēti ar `historical: true`. Grafikā tie attēloti oranžā krāsā ar iekrāsotu fonu, jaunģenerētie — zaļā. Kājenē redzams, cik punktu ir vēsturiski un cik jaunģenerēti. Tas ļauj uzreiz atšķirt datus no iepriekšējās servera sesijas no tiem, kas ienāk reāllaikā.
- **Datu dzēšana no saskarnes.** Jauns galapunkts `POST /api/purge` izdzēš saglabāto un atmiņā esošo vēsturi, izsūta klientiem `{ type: 'purge' }` un sāk ģenerēšanu no jauna. Frontendā pievienota poga «Dzēst datus» ar apstiprinājuma dialogu un kļūdas paziņojumu.
- **WebSocket ziņojumiem pievienots `type` lauks** (`datapoint` / `purge`), kas ļauj nodalīt vairākus ziņojumu veidus vienā kanālā.
- **Pilna vēsture datubāzē.** `master` zarā datubāzē tiek glabāti tikai pēdējie 15 ieraksti. Zarā `adjusted` tiek saglabāti visi ģenerētie punkti, bet `MAX_DATA_POINTS` ierobežo tikai to, cik daudz tiek ielādēts atmiņā un attēlots. Dati netiek zaudēti.
- **Backends glabā punktus atmiņā**, tāpēc `GET /api/datapoints` neveic datubāzes vaicājumu pie katra pieprasījuma.
- **Vērtības noapaļotas līdz 2 zīmēm aiz komata** (`master` zarā noapaļošana ir atkomentēta).

## MI izmantošana

- **Claude Code** — izmantots atsevišķās Vue frontenda daļās, jo ar šo ietvaru man nebija iepriekšējas pieredzes, un MI palīdzēja tajā orientēties. Tāpat izmantots komitu ziņojumu ģenerēšanai, balstoties uz izmaiņu diff.
- **GitHub Copilot** — inline ieteikumi, pieņemti dažviet.

Viss ar MI ģenerētais saturs ir pārskatīts un pārbaudīts.
