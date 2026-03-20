# PAWS — Pantheon API Server

Next.js aplikacija koja se direktno kači na Pantheon MSSQL bazu i izlaže REST API za upotrebu u webshopu ili bilo kojoj drugoj aplikaciji.

## Arhitektura

```
Klijent (webshop, frontend)
        ↓  HTTP
/api/pantheon/*  (Next.js API rute)
        ↓
lib/pantheon/services.ts  (SQL queriji)
        ↓
lib/db/connection.ts  (mssql connection pool)
        ↓
Microsoft SQL Server — Pantheon baza
```

---

## Postavljanje

```bash
npm install
cp .env.local.example .env.local
```

Popuni `.env.local`:

```env
DB_SERVER=192.168.1.10    # IP ili hostname SQL Servera
DB_PORT=1433              # default SQL Server port
DB_NAME=PANTHEON          # naziv Pantheon baze
DB_USER=sa                # SQL Server korisnik
DB_PASSWORD=tajna123      # lozinka
DB_ENCRYPT=false          # true samo za Azure / SSL
DB_TRUST_CERT=true        # false u produkciji sa validnim sertifikatom

INTERNAL_API_SECRET=      # opcionalno — štiti rute od vanjskog pozivanja
```

```bash
npm run dev   # http://localhost:3000
```

---

## Format odgovora

Svi endpointi vraćaju isti format:

```json
// Uspjeh
{ "success": true, "data": [ ... ] }

// Greška
{ "success": false, "error": "Poruka greške" }
```

---

## Zaštita ruta

Ako je `INTERNAL_API_SECRET` postavljen, svaki request mora imati header:

```
Authorization: Bearer <INTERNAL_API_SECRET>
```

Ako secret nije postavljen u `.env`, rute su otvorene (korisno za razvoj).

---

## Endpointi

### Šema baze — `/api/pantheon/schema`

Pomoćni endpoint za inspekciju Pantheon tabela.

```http
# Lista svih tabela
GET /api/pantheon/schema

# Kolone konkretne tabele
GET /api/pantheon/schema?table=tHE_SetItem
```

---

### Artikli — `/api/pantheon/idents`

**Tabela:** `tHE_SetItem`

#### Dohvati artikle (paginacija)

```http
GET /api/pantheon/idents
GET /api/pantheon/idents?top=50
GET /api/pantheon/idents?top=50&offset=50
```

| Parametar | Tip    | Default | Opis                        |
|-----------|--------|---------|-----------------------------|
| `top`     | number | 100     | Maksimalan broj rezultata   |
| `offset`  | number | 0       | Preskočiti N redova         |

```json
// Response
{
  "success": true,
  "data": [
    {
      "acIdent": "PRO001",
      "acName": "Naziv artikla",
      "acClassif": "ELEKTRONIKA",
      "anSalePrice": 1500.00,
      "anRTPrice": 1800.00,
      "anVAT": 17,
      "acUM": "KOM",
      "acActive": "T",
      "acWebShopItem": "T",
      "acHTTPPath": "https://...",
      ...
    }
  ]
}
```

#### Dohvati jedan artikal po šifri

```http
GET /api/pantheon/idents?code=PRO001
```

#### Pretraga sa filterima

```http
POST /api/pantheon/idents
Content-Type: application/json

{
  "conditions": [
    { "acFieldName": "acClassif", "acValue": "ELEKTRONIKA", "acCondition": "=" },
    { "acFieldName": "acActive",  "acValue": "T",            "acCondition": "=" }
  ],
  "top": 20,
  "offset": 0
}
```

Dostupni operatori za `acCondition`: `=` `!=` `>` `<` `>=` `<=` `LIKE` `IN`

#### Ažuriraj artikal

```http
PUT /api/pantheon/idents
Content-Type: application/json

{
  "acIdent": "PRO001",
  "acName": "Novi naziv",
  "anPrice": 1600
}
```

---

### Zalihe — `/api/pantheon/stock`

**Tabela:** `tHE_StockCard`

#### Dohvati zalihe

```http
# Sve zalihe
GET /api/pantheon/stock

# Za konkretan artikal
GET /api/pantheon/stock?ident=PRO001

# Za artikal u konkretnom magacinu
GET /api/pantheon/stock?ident=PRO001&warehouse=SKL1
```

| Parametar   | Tip    | Opis            |
|-------------|--------|-----------------|
| `ident`     | string | Šifra artikla   |
| `warehouse` | string | Šifra magacina  |

```json
// Response
{
  "success": true,
  "data": [
    {
      "acIdent": "PRO001",
      "acName": "Naziv artikla",
      "acWarehouse": "SKL1",
      "anStock": 100,
      "anReserved": 10,
      "anAvailable": 90
    }
  ]
}
```

#### Pretraga sa filterima

```http
POST /api/pantheon/stock
Content-Type: application/json

{
  "acIdent": "PRO001",
  "acWarehouse": "SKL1"
}
```

#### Primjer: provjera dostupnosti u kodu

```ts
const res = await fetch('/api/pantheon/stock?ident=PRO001');
const { data } = await res.json();
const available = data[0]?.anAvailable ?? 0;
const canOrder = available >= requestedQty;
```

---

### Kupci / Subjekti — `/api/pantheon/subjects`

**Tabela:** `tHE_SetSubj`

#### Dohvati sve subjekte

```http
GET /api/pantheon/subjects
```

#### Pronađi po emailu

```http
GET /api/pantheon/subjects?email=kupac@gmail.com
```

#### Pronađi po PIB-u

```http
GET /api/pantheon/subjects?vatid=123456789
```

```json
// Response
{
  "success": true,
  "data": [
    {
      "acSubject": "WEB00001",
      "acName": "Marko Marković",
      "acEmail": "kupac@gmail.com",
      "acPhone": "+381601234567",
      "acAddress": "Ulica bb",
      "acCity": "Beograd",
      "acCountry": "SRB",
      "acVATID": "123456789"
    }
  ]
}
```

#### Pretraga sa filterima

```http
POST /api/pantheon/subjects
Content-Type: application/json

{
  "conditions": [
    { "acFieldName": "acCity", "acValue": "Beograd", "acCondition": "=" }
  ]
}
```

#### Kreiraj novog kupca

Ako ne proslijediš `acSubject`, server automatski generiše šifru u formatu `WEB00001`, `WEB00002`, itd.

```http
PUT /api/pantheon/subjects
Content-Type: application/json

{
  "acName": "Marko Marković",
  "acEmail": "kupac@gmail.com",
  "acPhone": "+381601234567",
  "acAddress": "Ulica bb",
  "acCity": "Beograd",
  "acCountry": "SRB",
  "acVATID": "123456789"
}
```

```json
// Response
{ "success": true, "data": { "acSubject": "WEB00001" } }
```

#### Ažuriraj kupca

Šalji samo polja koja želiš promijeniti + obavezno `acSubject`.

```http
PATCH /api/pantheon/subjects
Content-Type: application/json

{
  "acSubject": "WEB00001",
  "acEmail": "novi@gmail.com",
  "acPhone": "+381699999999"
}
```

#### Primjer: pronađi ili kreiraj kupca

```ts
// 1. Pronađi po emailu
const res = await fetch('/api/pantheon/subjects?email=kupac@gmail.com');
const { data } = await res.json();

let acSubject: string;

if (data && data.length > 0) {
  acSubject = data[0].acSubject;
} else {
  // 2. Kreiraj novog
  const create = await fetch('/api/pantheon/subjects', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      acName: 'Marko Marković',
      acEmail: 'kupac@gmail.com',
      acCity: 'Beograd',
      acCountry: 'SRB',
    }),
  });
  const { data: created } = await create.json();
  acSubject = created.acSubject;
}
```

---

### Narudžbine — `/api/pantheon/orders`

**Tabele:** `tHE_OrderH` (zaglavlje) + `tHE_OrderF` (stavke)

#### Dohvati narudžbine

```http
# Sve narudžbine
GET /api/pantheon/orders

# Po ključu dokumenta
GET /api/pantheon/orders?key=110-000001

# Po tipu dokumenta
GET /api/pantheon/orders?doctype=110
```

```json
// Response
{
  "success": true,
  "data": [
    {
      "acKey": "110-000001",
      "anNo": 1,
      "acDocType": "110",
      "acSubject": "WEB00001",
      "acSubjectName": "Marko Marković",
      "adDate": "2025-03-20T00:00:00.000Z",
      "acWarehouse": "SKL1",
      "acStatus": "0",
      "acIdent": "PRO001",
      "acIdentName": "Naziv artikla",
      "anQty": 2,
      "anPrice": 1500,
      "anRebate": 0
    }
  ]
}
```

#### Pretraga sa filterima

```http
POST /api/pantheon/orders
Content-Type: application/json

{
  "acDocType": "110",
  "conditions": [
    { "acFieldName": "h.acSubject", "acValue": "WEB00001", "acCondition": "=" }
  ]
}
```

#### Kreiraj narudžbu

```http
PUT /api/pantheon/orders
Content-Type: application/json

{
  "acDocType": "110",
  "acSubject": "WEB00001",
  "acWarehouse": "SKL1",
  "adDate": "2025-03-20",
  "acDesc": "Web narudžba",
  "items": [
    { "acIdent": "PRO001", "anQty": 2, "anPrice": 1500 },
    { "acIdent": "PRO002", "anQty": 1, "anPrice": 3000, "anRebate": 10 }
  ]
}
```

```json
// Response
{
  "success": true,
  "data": {
    "acKey": "110-000001",
    "anNo": 1,
    "status": "created"
  }
}
```

#### Obriši narudžbu

```http
DELETE /api/pantheon/orders?key=110-000001
```

#### Primjer: kompletan flow kreiranja narudžbe

```ts
async function createOrder(cart: CartItem[], customer: CustomerData) {
  // 1. Pronađi ili kreiraj kupca
  const subjRes = await fetch(`/api/pantheon/subjects?email=${customer.email}`);
  const { data: subjects } = await subjRes.json();

  let acSubject: string;
  if (subjects?.length > 0) {
    acSubject = subjects[0].acSubject;
  } else {
    const createRes = await fetch('/api/pantheon/subjects', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customer),
    });
    const { data } = await createRes.json();
    acSubject = data.acSubject;
  }

  // 2. Kreiraj narudžbu
  const orderRes = await fetch('/api/pantheon/orders', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      acDocType: '110',
      acSubject,
      acWarehouse: 'SKL1',
      adDate: new Date().toISOString().split('T')[0],
      items: cart.map(item => ({
        acIdent: item.sku,
        anQty: item.quantity,
        anPrice: item.price,
      })),
    }),
  });

  const { data: order } = await orderRes.json();
  return order.acKey; // npr. "110-000042"
}
```

---

### Robni dokumenti — `/api/pantheon/move`

**Tabele:** `tHE_MoveH` (zaglavlje) + `tHE_MoveF` (stavke)

Koristi se za otpremnice, primke, interne prenose i sl.

#### Dohvati dokumente

```http
# Svi dokumenti
GET /api/pantheon/move

# Po ključu
GET /api/pantheon/move?key=220-000001

# Po tipu dokumenta
GET /api/pantheon/move?doctype=220
```

#### Pretraga sa filterima

```http
POST /api/pantheon/move
Content-Type: application/json

{
  "acDocType": "220",
  "conditions": [
    { "acFieldName": "h.acSubject", "acValue": "WEB00001", "acCondition": "=" }
  ]
}
```

#### Kreiraj robni dokument

```http
PUT /api/pantheon/move
Content-Type: application/json

{
  "acDocType": "220",
  "acSubject": "WEB00001",
  "acWarehouse": "SKL1",
  "adDate": "2025-03-20",
  "items": [
    { "acIdent": "PRO001", "anQty": 5, "anPrice": 1200 }
  ]
}
```

```json
// Response
{ "success": true, "data": { "acKey": "220-000001" } }
```

#### Obriši dokument

```http
DELETE /api/pantheon/move?key=220-000001
```

---

## Korišćenje u Server komponentama (Next.js)

Umjesto HTTP poziva, možeš direktno koristiti service funkcije:

```ts
// app/products/page.tsx
import { identService } from '@/lib/pantheon/services';

export default async function ProductsPage() {
  const items = await identService.retrieve({
    conditions: [
      { acFieldName: 'acWebShopItem', acValue: 'T', acCondition: '=' },
      { acFieldName: 'acActive',      acValue: 'T', acCondition: '=' },
    ],
    top: 50,
  });

  return (
    <ul>
      {items.map(item => (
        <li key={item.acIdent}>{item.acName} — {item.anRTPrice} RSD</li>
      ))}
    </ul>
  );
}
```

---

## Struktura projekta

```
paws/
├── .env.local.example
├── package.json
├── tsconfig.json
├── next.config.ts
│
├── lib/
│   ├── db/
│   │   └── connection.ts        — MSSQL connection pool
│   └── pantheon/
│       ├── types.ts             — TypeScript tipovi
│       ├── services.ts          — SQL queriji (identService, stockService, ...)
│       └── middleware.ts        — withPantheon() wrapper, parseBody()
│
└── app/
    ├── layout.tsx
    ├── page.tsx                 — lista endpointa
    └── api/pantheon/
        ├── schema/route.ts      — GET  inspekcija tabela
        ├── idents/route.ts      — GET POST PUT
        ├── stock/route.ts       — GET POST
        ├── subjects/route.ts    — GET POST PUT PATCH
        ├── orders/route.ts      — GET POST PUT DELETE
        └── move/route.ts        — GET POST PUT DELETE
```

---

## Pantheon tabele

| Tabela         | Opis                              |
|----------------|-----------------------------------|
| `tHE_SetItem`  | Artikli / identi                  |
| `tHE_SetSubj`  | Kupci, dobavljači, subjekti       |
| `tHE_StockCard`| Stanje zaliha po magacinu         |
| `tHE_OrderH`   | Zaglavlja narudžbina              |
| `tHE_OrderF`   | Stavke narudžbina                 |
| `tHE_MoveH`    | Zaglavlja robnih dokumenata       |
| `tHE_MoveF`    | Stavke robnih dokumenata          |

---

## Napomene

- `anAvailable` = `anStock - anReserved` (izračunava se u queriju)
- Šifre kupaca se automatski generišu kao `WEB00001`, `WEB00002`, ... ako nisu proslijeđene
- Kreiranje narudžbe/dokumenta se izvršava u SQL transakciji — ako jedna stavka ne prođe, cijeli dokument se poništava
- Binarne kolone (`acPicture`, `acTouchPicture`, `acPrtPicture`, `abIcon`, `acDescrRTF`, `acTechProcedureRTF`) su isključene iz odgovora — za slike koristiti `acHTTPPath`
- Default paginacija: 100 artikala po pozivu (`?top=100&offset=0`)
