export default function Home() {
  return (
    <main style={styles.main}>
      <header style={styles.header}>
        <h1 style={styles.title}>PAWS</h1>
        <p style={styles.subtitle}>Pantheon API Server</p>
        <p style={styles.desc}>
          Next.js aplikacija koja se direktno kači na Pantheon MSSQL bazu i izlaže REST API.
        </p>
      </header>

      {/* Arhitektura */}
      <section style={styles.section}>
        <h2 style={styles.h2}>Arhitektura</h2>
        <pre style={styles.pre}>{`Klijent (webshop, frontend)
        ↓  HTTP
/api/pantheon/*  (Next.js API rute)
        ↓
lib/pantheon/services.ts  (SQL queriji)
        ↓
lib/db/connection.ts  (mssql connection pool)
        ↓
Microsoft SQL Server — Pantheon baza`}</pre>
      </section>

      {/* Endpointi */}
      <section style={styles.section}>
        <h2 style={styles.h2}>Endpointi</h2>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Endpoint</th>
              <th style={styles.th}>Metode</th>
              <th style={styles.th}>Tabela</th>
              <th style={styles.th}>Opis</th>
            </tr>
          </thead>
          <tbody>
            {endpoints.map((e) => (
              <tr key={e.path}>
                <td style={styles.td}><code style={styles.code}>{e.path}</code></td>
                <td style={styles.td}>
                  {e.methods.map((m) => (
                    <span key={m} style={{ ...styles.badge, ...methodColor(m) }}>{m}</span>
                  ))}
                </td>
                <td style={styles.td}><code style={styles.tableCode}>{e.table}</code></td>
                <td style={styles.td}>{e.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Format odgovora */}
      <section style={styles.section}>
        <h2 style={styles.h2}>Format odgovora</h2>
        <div style={styles.grid2}>
          <div>
            <p style={styles.label}>Uspjeh</p>
            <pre style={styles.pre}>{`{
  "success": true,
  "data": [ ... ]
}`}</pre>
          </div>
          <div>
            <p style={styles.label}>Greška</p>
            <pre style={{ ...styles.pre, borderLeft: "3px solid #e53e3e" }}>{`{
  "success": false,
  "error": "Poruka greške"
}`}</pre>
          </div>
        </div>
      </section>

      {/* Paginacija */}
      <section style={styles.section}>
        <h2 style={styles.h2}>Paginacija (artikli)</h2>
        <pre style={styles.pre}>{`GET /api/pantheon/idents           → prvih 100
GET /api/pantheon/idents?top=50    → prvih 50
GET /api/pantheon/idents?offset=50 → sljedećih 100 (od 51.)
GET /api/pantheon/idents?code=XXX  → jedan artikal po šifri`}</pre>
      </section>

      {/* Filteri */}
      <section style={styles.section}>
        <h2 style={styles.h2}>Filteri (POST)</h2>
        <p style={styles.label}>Svi GET endpointi imaju POST varijantu sa filterima:</p>
        <pre style={styles.pre}>{`POST /api/pantheon/idents
{
  "conditions": [
    { "acFieldName": "acClassif", "acValue": "ELEKTRONIKA", "acCondition": "=" },
    { "acFieldName": "acActive",  "acValue": "T",            "acCondition": "=" }
  ],
  "top": 20,
  "offset": 0
}

// Operatori: =  !=  >  <  >=  <=  LIKE  IN`}</pre>
      </section>

      {/* Postavljanje */}
      <section style={styles.section}>
        <h2 style={styles.h2}>Postavljanje</h2>
        <pre style={styles.pre}>{`cp .env.local.example .env.local`}</pre>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Varijabla</th>
              <th style={styles.th}>Opis</th>
              <th style={styles.th}>Primjer</th>
            </tr>
          </thead>
          <tbody>
            {envVars.map((v) => (
              <tr key={v.name}>
                <td style={styles.td}><code style={styles.code}>{v.name}</code></td>
                <td style={styles.td}>{v.desc}</td>
                <td style={styles.td}><code style={styles.tableCode}>{v.example}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Pantheon tabele */}
      <section style={styles.section}>
        <h2 style={styles.h2}>Pantheon tabele</h2>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Tabela</th>
              <th style={styles.th}>Opis</th>
            </tr>
          </thead>
          <tbody>
            {tables.map((t) => (
              <tr key={t.name}>
                <td style={styles.td}><code style={styles.code}>{t.name}</code></td>
                <td style={styles.td}>{t.desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <footer style={styles.footer}>
        PAWS — Pantheon API Server · Next.js + MSSQL
      </footer>
    </main>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const endpoints = [
  { path: "/api/pantheon/schema",   methods: ["GET"],                          table: "INFORMATION_SCHEMA", desc: "Inspekcija tabela i kolona" },
  { path: "/api/pantheon/idents",   methods: ["GET", "POST", "PUT"],           table: "tHE_SetItem",        desc: "Artikli — dohvat, filteri, ažuriranje" },
  { path: "/api/pantheon/stock",    methods: ["GET", "POST"],                  table: "tHE_StockCard",      desc: "Zalihe po artiklu i magacinu" },
  { path: "/api/pantheon/subjects", methods: ["GET", "POST", "PUT", "PATCH"],  table: "tHE_SetSubj",        desc: "Kupci — dohvat, kreiranje, ažuriranje" },
  { path: "/api/pantheon/orders",   methods: ["GET", "POST", "PUT", "DELETE"], table: "tHE_OrderH/F",       desc: "Narudžbine — kompletan CRUD" },
  { path: "/api/pantheon/move",     methods: ["GET", "POST", "PUT", "DELETE"], table: "tHE_MoveH/F",        desc: "Robni dokumenti — kompletan CRUD" },
];

const envVars = [
  { name: "DB_SERVER",          desc: "IP ili hostname SQL Servera",      example: "192.168.1.10" },
  { name: "DB_PORT",            desc: "SQL Server port",                  example: "1433" },
  { name: "DB_NAME",            desc: "Naziv Pantheon baze",              example: "PANTHEON" },
  { name: "DB_USER",            desc: "SQL Server korisnik",              example: "sa" },
  { name: "DB_PASSWORD",        desc: "Lozinka",                         example: "••••••••" },
  { name: "DB_ENCRYPT",         desc: "SSL enkripcija (Azure)",           example: "false" },
  { name: "DB_TRUST_CERT",      desc: "Trust self-signed sertifikat",     example: "true" },
  { name: "INTERNAL_API_SECRET",desc: "Zaštita ruta (opcionalno)",        example: "tajni-string" },
];

const tables = [
  { name: "tHE_SetItem",   desc: "Artikli / identi" },
  { name: "tHE_SetSubj",   desc: "Kupci, dobavljači, subjekti" },
  { name: "tHE_StockCard", desc: "Stanje zaliha po magacinu" },
  { name: "tHE_OrderH",    desc: "Zaglavlja narudžbina" },
  { name: "tHE_OrderF",    desc: "Stavke narudžbina" },
  { name: "tHE_MoveH",     desc: "Zaglavlja robnih dokumenata" },
  { name: "tHE_MoveF",     desc: "Stavke robnih dokumenata" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function methodColor(method: string): React.CSSProperties {
  const colors: Record<string, string> = {
    GET:    "#2b6cb0",
    POST:   "#276749",
    PUT:    "#744210",
    PATCH:  "#553c9a",
    DELETE: "#742a2a",
  };
  return { background: colors[method] ?? "#4a5568" };
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
  main: {
    fontFamily: "'Menlo', 'Consolas', monospace",
    fontSize: "0.875rem",
    lineHeight: 1.6,
    padding: "2rem",
    maxWidth: 900,
    margin: "0 auto",
    color: "#1a202c",
  },
  header: {
    borderBottom: "2px solid #e2e8f0",
    paddingBottom: "1.5rem",
    marginBottom: "2rem",
  },
  title: {
    fontSize: "2rem",
    fontWeight: 700,
    margin: "0 0 0.25rem",
    letterSpacing: "-0.5px",
  },
  subtitle: {
    fontSize: "1rem",
    color: "#718096",
    margin: "0 0 0.75rem",
  },
  desc: {
    margin: 0,
    color: "#4a5568",
  },
  section: {
    marginBottom: "2.5rem",
  },
  h2: {
    fontSize: "1rem",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#718096",
    margin: "0 0 0.75rem",
    borderBottom: "1px solid #e2e8f0",
    paddingBottom: "0.4rem",
  },
  label: {
    fontSize: "0.75rem",
    color: "#718096",
    margin: "0 0 0.35rem",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  pre: {
    background: "#f7fafc",
    border: "1px solid #e2e8f0",
    borderLeft: "3px solid #4299e1",
    borderRadius: 4,
    padding: "1rem",
    margin: 0,
    overflowX: "auto",
    fontSize: "0.8rem",
    lineHeight: 1.7,
    whiteSpace: "pre",
  },
  grid2: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "1rem",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    textAlign: "left",
    borderBottom: "2px solid #e2e8f0",
    padding: "0.5rem 0.75rem",
    color: "#4a5568",
    fontSize: "0.8rem",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
  },
  td: {
    borderBottom: "1px solid #f0f0f0",
    padding: "0.5rem 0.75rem",
    verticalAlign: "middle",
  },
  code: {
    background: "#edf2f7",
    padding: "0.1rem 0.4rem",
    borderRadius: 3,
    fontSize: "0.8rem",
  },
  tableCode: {
    color: "#718096",
    fontSize: "0.78rem",
  },
  badge: {
    display: "inline-block",
    color: "#fff",
    fontSize: "0.65rem",
    fontWeight: 700,
    padding: "0.15rem 0.4rem",
    borderRadius: 3,
    marginRight: "0.25rem",
    letterSpacing: "0.04em",
  },
  footer: {
    marginTop: "3rem",
    paddingTop: "1rem",
    borderTop: "1px solid #e2e8f0",
    color: "#a0aec0",
    fontSize: "0.75rem",
    textAlign: "center",
  },
};
