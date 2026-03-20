// ─── Zajednički tipovi ────────────────────────────────────────────────────────

export interface PawsCondition {
  acFieldName: string;
  acValue: string | number;
  acCondition?: "=" | "!=" | ">" | "<" | ">=" | "<=" | "LIKE" | "IN";
}

// ─── Ident (Artikli/Identi) ────────────────────────────────────────────────────

export interface IdentRetrieveRequest {
  anIdent?: number;
  acIdent?: string;
  conditions?: PawsCondition[];
  fields?: string[];
  top?: number;    // maks. broj rezultata (default 100)
  offset?: number; // za paginaciju
}

export interface Ident {
  acIdent: string;
  acName: string;
  acClassif: string;        // grupa / klasifikacija
  acClassif2: string;
  acCode: string;           // dodatna šifra / barkod
  anVAT: number;            // stopa PDV-a
  acVATCode: string;        // šifra PDV-a
  acCurrency: string;
  anSalePrice: number;      // maloprodajna cijena
  anRTPrice: number;        // MPC
  anWSPrice: number;        // veleprodajna cijena
  anBuyPrice: number;       // nabavna cijena
  anPrice: number;
  anRebate: number;
  anDiscount: number;
  anDiscountPrice: number;
  anDiscountPriceRT: number;
  adDiscountBegin?: string;
  adDiscountEnd?: string;
  acUM: string;             // jedinica mjere
  acUM2: string;
  acUM3: string;
  anUMToUM2: number;
  anUMToUM3: number;
  acActive: string;         // 'T' = aktivan
  acWebShopItem: string;    // 'T' = prikazati na webshopu
  acHTTPPath: string;       // URL slike
  acDescr: string;          // opis
  acNote: string;
  acOrigin: string;
  acCustTariff: string;     // carinska tarifa
  anDimHeight: number;
  anDimWidth: number;
  anDimDepth: number;
  anDimWeight: number;
  anDimWeightBrutto: number;
  anMinStock: number;
  anMaxStock: number;
  anMinMargin: number;
  anMaxRebate: number;
  acDept: string;
  acCostDrv: string;
  acFieldSA?: string;       // custom polja
  acFieldSB?: string;
  acFieldSC?: string;
  acFieldSD?: string;
  acFieldSE?: string;
  acFieldSF?: string;
  acFieldSG?: string;
  acFieldSH?: string;
  acFieldSI?: string;
  acFieldSJ?: string;
  anFieldNA?: number;
  anFieldNB?: number;
  anFieldNC?: number;
  anFieldND?: number;
  anFieldNE?: number;
  adTimeIns?: string;
  adTimeChg?: string;
  [key: string]: unknown;
}

export interface IdentInsertRequest {
  acIdent: string;
  acName: string;
  acUM?: string;
  anPrice?: number;
  acGroup?: string;
  acBarCode?: string;
  [key: string]: unknown;
}

// ─── Stock (Zalihe) ───────────────────────────────────────────────────────────

export interface StockRequest {
  acIdent?: string;
  anIdent?: number;
  acWarehouse?: string;
  conditions?: PawsCondition[];
}

export interface StockItem {
  acIdent: string;
  acName: string;
  acWarehouse: string;
  anStock: number;
  anReserved?: number;
  anAvailable?: number;
  [key: string]: unknown;
}

// ─── Subject (Kupci/Dobavljači) ───────────────────────────────────────────────

export interface SubjectRetrieveRequest {
  acSubject?: string;
  conditions?: PawsCondition[];
  fields?: string[];
}

export interface Subject {
  acSubject: string;
  acName: string;
  acName2?: string;
  acAddress?: string;
  acPost?: string;
  acCity?: string;
  acCountry?: string;
  acPhone?: string;
  acEmail?: string;
  acVATID?: string;        // PIB
  acRegNo?: string;        // matični broj
  anRebate?: number;
  acPriceList?: string;
  [key: string]: unknown;
}

export interface SubjectInsertRequest {
  acSubject?: string;      // ako je prazno, Pantheon ga generiše
  acName: string;
  acAddress?: string;
  acPost?: string;
  acCity?: string;
  acCountry?: string;
  acPhone?: string;
  acEmail?: string;
  acVATID?: string;
  [key: string]: unknown;
}

// ─── Order (Narudžbine) ───────────────────────────────────────────────────────

export interface OrderRetrieveRequest {
  acKey?: string;
  anNo?: number;
  acDocType?: string;
  conditions?: PawsCondition[];
}

export interface OrderItem {
  acIdent: string;
  anQty: number;
  anPrice?: number;
  anRebate?: number;
  acDesc?: string;
}

export interface OrderCreateRequest {
  acDocType: string;       // tip dokumenta (npr. "110" za prodajnu narudžbu)
  acSubject: string;       // šifra kupca
  acWarehouse?: string;
  adDate?: string;         // ISO date string
  acDesc?: string;
  items: OrderItem[];
}

export interface OrderCreateResponse {
  acKey: string;
  anNo: number;
  status: string;
  [key: string]: unknown;
}

// ─── Move (Robni promet / Izlazni dokumenti) ──────────────────────────────────

export interface MoveRetrieveRequest {
  acKey?: string;
  acDocType?: string;
  conditions?: PawsCondition[];
}

export interface MoveDocument {
  acKey: string;
  anNo: number;
  acDocType: string;
  acSubject: string;
  adDate: string;
  anAmount: number;
  acStatus: string;
  items?: MoveDocumentItem[];
  [key: string]: unknown;
}

export interface MoveDocumentItem {
  acIdent: string;
  acName: string;
  anQty: number;
  anPrice: number;
  anAmount: number;
  [key: string]: unknown;
}

export interface MoveInsertRequest {
  acDocType: string;
  acSubject: string;
  acWarehouse?: string;
  adDate?: string;
  items: OrderItem[];
  [key: string]: unknown;
}

// ─── DBObjects (Raw SQL/Procedure) ───────────────────────────────────────────

export interface ExecProcRequest {
  procedures: Array<{
    acProcedure: string;
    params?: Record<string, unknown>;
  }>;
}

export interface SelectTableRequest {
  tables: Array<{
    acTableName: string;
    conditions?: PawsCondition[];
    fields?: string[];
    orderBy?: string;
    top?: number;
  }>;
}
