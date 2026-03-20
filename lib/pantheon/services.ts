import { getPool, sql } from "@/lib/db/connection";
import type {
  Ident,
  IdentInsertRequest,
  IdentRetrieveRequest,
  StockItem,
  StockRequest,
  Subject,
  SubjectInsertRequest,
  SubjectRetrieveRequest,
  OrderCreateRequest,
  OrderCreateResponse,
  OrderRetrieveRequest,
  MoveDocument,
  MoveInsertRequest,
  MoveRetrieveRequest,
  PawsCondition,
} from "./types";

// ─── Helper: WHERE clause iz conditions ───────────────────────────────────────

function buildWhere(conditions: PawsCondition[] = []): string {
  if (conditions.length === 0) return "";
  const clauses = conditions.map((c) => {
    const val = typeof c.acValue === "string" ? `'${c.acValue.replace(/'/g, "''")}'` : c.acValue;
    return `${c.acFieldName} ${c.acCondition ?? "="} ${val}`;
  });
  return "WHERE " + clauses.join(" AND ");
}

// ─── Ident (Artikli) ──────────────────────────────────────────────────────────

export const identService = {
  retrieve: async (params: IdentRetrieveRequest = {}): Promise<Ident[]> => {
    const pool = await getPool();
    const where = buildWhere(params.conditions);
    const extra = params.acIdent
      ? `WHERE acIdent = '${params.acIdent.replace(/'/g, "''")}'`
      : where;

    const top = params.top ?? 100;
    const offset = params.offset ?? 0;

    const result = await pool.request().query(`
      SELECT
        acIdent, acName, acClassif, acClassif2, acCode,
        anVAT, acVATCode, acVATCodeLow, acVATCodeReceive, anVATReceive,
        acCurrency, anSalePrice, anRTPrice, anWSPrice, anWSPrice2,
        anBuyPrice, anProdPrice, anPrice, anRebate, anDiscount,
        anDiscountPrice, anDiscountPriceRT, adDiscountBegin, adDiscountEnd,
        acUM, acUM2, acUM3, anUMToUM2, anUMToUM3,
        acActive, acWebShopItem, acHTTPPath,
        acDescr, acNote, acTechProcedure,
        acOrigin, acCustTariff,
        anDimHeight, anDimWidth, anDimDepth, anDimWeight, anDimWeightBrutto,
        anMinStock, anMaxStock, anOptStock, anMinMargin, anMaxRebate,
        acDept, acCostDrv, acSupplier, acSetOfItem,
        acFieldSA, acFieldSB, acFieldSC, acFieldSD, acFieldSE,
        acFieldSF, acFieldSG, acFieldSH, acFieldSI, acFieldSJ,
        anFieldNA, anFieldNB, anFieldNC, anFieldND, anFieldNE,
        anFieldNF, anFieldNG, anFieldNH, anFieldNI, anFieldNJ,
        adFieldDA, adFieldDB, adFieldDC, adFieldDD,
        adTimeIns, anUserIns, adTimeChg, anUserChg,
        anQId, acBullId, acBST, anPLUCode, anPLUCode2,
        anWarrenty, anDeliveryDeadline, anOrderMinQty, anOrderOptQty,
        abRoundQtyToInt, abConvertToUmForPos, acUmForPos,
        abIsDomestic, anColorCode, acSerialNo, acSerialnoDueType,
        acPacking, acBackPacking, acPackagingType,
        anPackWeight, anPackWasteWeight,
        acAcct, acAcctIncome, acAcctBuyVASale, acAcctNotTaxDeduct
      FROM tHE_SetItem
      ${extra}
      ORDER BY acIdent
      OFFSET ${offset} ROWS FETCH NEXT ${top} ROWS ONLY
    `);
    return result.recordset as Ident[];
  },

  getByCode: async (acIdent: string): Promise<Ident[]> => {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("acIdent", sql.VarChar, acIdent)
      .query(`
        SELECT
          acIdent, acName, acClassif, acClassif2, acCode,
          anVAT, acVATCode, acVATCodeLow, acVATCodeReceive, anVATReceive,
          acCurrency, anSalePrice, anRTPrice, anWSPrice, anWSPrice2,
          anBuyPrice, anProdPrice, anPrice, anRebate, anDiscount,
          anDiscountPrice, anDiscountPriceRT, adDiscountBegin, adDiscountEnd,
          acUM, acUM2, acUM3, anUMToUM2, anUMToUM3,
          acActive, acWebShopItem, acHTTPPath,
          acDescr, acNote, acTechProcedure,
          acOrigin, acCustTariff,
          anDimHeight, anDimWidth, anDimDepth, anDimWeight, anDimWeightBrutto,
          anMinStock, anMaxStock, anOptStock, anMinMargin, anMaxRebate,
          acDept, acCostDrv, acSupplier, acSetOfItem,
          acFieldSA, acFieldSB, acFieldSC, acFieldSD, acFieldSE,
          acFieldSF, acFieldSG, acFieldSH, acFieldSI, acFieldSJ,
          anFieldNA, anFieldNB, anFieldNC, anFieldND, anFieldNE,
          anFieldNF, anFieldNG, anFieldNH, anFieldNI, anFieldNJ,
          adFieldDA, adFieldDB, adFieldDC, adFieldDD,
          adTimeIns, anUserIns, adTimeChg, anUserChg,
          anQId, acBullId, acBST, anPLUCode, anPLUCode2,
          anWarrenty, anDeliveryDeadline, anOrderMinQty, anOrderOptQty,
          abRoundQtyToInt, abConvertToUmForPos, acUmForPos,
          abIsDomestic, anColorCode, acSerialNo, acSerialnoDueType,
          acPacking, acBackPacking, acPackagingType,
          anPackWeight, anPackWasteWeight,
          acAcct, acAcctIncome, acAcctBuyVASale, acAcctNotTaxDeduct
        FROM tHE_SetItem
        WHERE acIdent = @acIdent
      `);
    return result.recordset as Ident[];
  },

  insert: async (data: IdentInsertRequest): Promise<{ acIdent: string }> => {
    const pool = await getPool();
    await pool
      .request()
      .input("acIdent", sql.VarChar, data.acIdent)
      .input("acName", sql.VarChar, data.acName)
      .input("acUM", sql.VarChar, data.acUM ?? "KOM")
      .input("anPrice", sql.Decimal(18, 4), data.anPrice ?? 0)
      .input("acGroup", sql.VarChar, data.acGroup ?? "")
      .input("acBarCode", sql.VarChar, data.acBarCode ?? "")
      .query(`
        INSERT INTO tHE_SetItem (acIdent, acName, acUM, anPrice, acGroup, acBarCode)
        VALUES (@acIdent, @acName, @acUM, @anPrice, @acGroup, @acBarCode)
      `);
    return { acIdent: data.acIdent };
  },

  update: async (data: Partial<IdentInsertRequest> & { acIdent: string }): Promise<void> => {
    const pool = await getPool();
    const sets: string[] = [];
    const req = pool.request().input("acIdent", sql.VarChar, data.acIdent);

    if (data.acName !== undefined) { req.input("acName", sql.VarChar, data.acName); sets.push("acName = @acName"); }
    if (data.acUM !== undefined)   { req.input("acUM", sql.VarChar, data.acUM);     sets.push("acUM = @acUM"); }
    if (data.anPrice !== undefined) { req.input("anPrice", sql.Decimal(18, 4), data.anPrice); sets.push("anPrice = @anPrice"); }
    if (data.acGroup !== undefined) { req.input("acGroup", sql.VarChar, data.acGroup); sets.push("acGroup = @acGroup"); }
    if (data.acBarCode !== undefined) { req.input("acBarCode", sql.VarChar, data.acBarCode); sets.push("acBarCode = @acBarCode"); }

    if (sets.length === 0) return;
    await req.query(`UPDATE tHE_SetItem SET ${sets.join(", ")} WHERE acIdent = @acIdent`);
  },
};

// ─── Stock (Zalihe) ───────────────────────────────────────────────────────────

export const stockService = {
  get: async (params: StockRequest = {}): Promise<StockItem[]> => {
    const pool = await getPool();
    const req = pool.request();
    const conditions: string[] = [];

    if (params.acIdent) {
      req.input("acIdent", sql.VarChar, params.acIdent);
      conditions.push("s.acIdent = @acIdent");
    }
    if (params.acWarehouse) {
      req.input("acWarehouse", sql.VarChar, params.acWarehouse);
      conditions.push("s.acWarehouse = @acWarehouse");
    }

    const where = conditions.length ? "WHERE " + conditions.join(" AND ") : "";

    const result = await req.query(`
      SELECT
        s.acIdent,
        i.acName,
        s.acWarehouse,
        s.anStock,
        s.anReserved,
        s.anStock - ISNULL(s.anReserved, 0) AS anAvailable
      FROM tHE_StockCard s
      LEFT JOIN tHE_SetItem i ON i.acIdent = s.acIdent
      ${where}
      ORDER BY s.acIdent
    `);
    return result.recordset as StockItem[];
  },

  getByIdent: async (acIdent: string, acWarehouse?: string): Promise<StockItem[]> => {
    return stockService.get({ acIdent, acWarehouse });
  },

  isAvailable: async (acIdent: string, quantity: number, acWarehouse?: string): Promise<boolean> => {
    const stock = await stockService.getByIdent(acIdent, acWarehouse);
    if (!stock || stock.length === 0) return false;
    const total = stock.reduce((sum, s) => sum + (s.anAvailable ?? s.anStock), 0);
    return total >= quantity;
  },
};

// ─── Subject (Kupci) ──────────────────────────────────────────────────────────

export const subjectService = {
  retrieve: async (params: SubjectRetrieveRequest = {}): Promise<Subject[]> => {
    const pool = await getPool();
    const where = buildWhere(params.conditions);
    const extra = params.acSubject
      ? `WHERE acSubject = '${params.acSubject.replace(/'/g, "''")}'`
      : where;

    const result = await pool.request().query(`
      SELECT * FROM tHE_SetSubj
      ${extra}
      ORDER BY acName
    `);
    return result.recordset as Subject[];
  },

  findByEmail: async (email: string): Promise<Subject[]> => {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("email", sql.VarChar, email)
      .query(`SELECT * FROM tHE_SetSubj WHERE acEmail = @email`);
    return result.recordset as Subject[];
  },

  findByVATID: async (vatId: string): Promise<Subject[]> => {
    const pool = await getPool();
    const result = await pool
      .request()
      .input("vatId", sql.VarChar, vatId)
      .query(`SELECT * FROM tHE_SetSubj WHERE acVATID = @vatId`);
    return result.recordset as Subject[];
  },

  insert: async (data: SubjectInsertRequest): Promise<{ acSubject: string }> => {
    const pool = await getPool();

    // Generiši šifru ako nije proslijeđena
    let acSubject = data.acSubject;
    if (!acSubject) {
      const res = await pool.request().query(`
        SELECT TOP 1 acSubject FROM tHE_SetSubj
        WHERE acSubject LIKE 'WEB%'
        ORDER BY acSubject DESC
      `);
      const last = res.recordset[0]?.acSubject as string | undefined;
      const num = last ? parseInt(last.replace("WEB", "")) + 1 : 1;
      acSubject = `WEB${String(num).padStart(5, "0")}`;
    }

    await pool
      .request()
      .input("acSubject", sql.VarChar, acSubject)
      .input("acName", sql.VarChar, data.acName)
      .input("acAddress", sql.VarChar, data.acAddress ?? "")
      .input("acPost", sql.VarChar, data.acPost ?? "")
      .input("acCity", sql.VarChar, data.acCity ?? "")
      .input("acCountry", sql.VarChar, data.acCountry ?? "")
      .input("acPhone", sql.VarChar, data.acPhone ?? "")
      .input("acEmail", sql.VarChar, data.acEmail ?? "")
      .input("acVATID", sql.VarChar, data.acVATID ?? "")
      .query(`
        INSERT INTO tHE_SetSubj
          (acSubject, acName, acAddress, acPost, acCity, acCountry, acPhone, acEmail, acVATID)
        VALUES
          (@acSubject, @acName, @acAddress, @acPost, @acCity, @acCountry, @acPhone, @acEmail, @acVATID)
      `);
    return { acSubject };
  },

  update: async (data: Partial<SubjectInsertRequest> & { acSubject: string }): Promise<void> => {
    const pool = await getPool();
    const sets: string[] = [];
    const req = pool.request().input("acSubject", sql.VarChar, data.acSubject);

    if (data.acName !== undefined)    { req.input("acName", sql.VarChar, data.acName);       sets.push("acName = @acName"); }
    if (data.acAddress !== undefined) { req.input("acAddress", sql.VarChar, data.acAddress); sets.push("acAddress = @acAddress"); }
    if (data.acPost !== undefined)    { req.input("acPost", sql.VarChar, data.acPost);        sets.push("acPost = @acPost"); }
    if (data.acCity !== undefined)    { req.input("acCity", sql.VarChar, data.acCity);        sets.push("acCity = @acCity"); }
    if (data.acCountry !== undefined) { req.input("acCountry", sql.VarChar, data.acCountry); sets.push("acCountry = @acCountry"); }
    if (data.acPhone !== undefined)   { req.input("acPhone", sql.VarChar, data.acPhone);      sets.push("acPhone = @acPhone"); }
    if (data.acEmail !== undefined)   { req.input("acEmail", sql.VarChar, data.acEmail);      sets.push("acEmail = @acEmail"); }
    if (data.acVATID !== undefined)   { req.input("acVATID", sql.VarChar, data.acVATID);      sets.push("acVATID = @acVATID"); }

    if (sets.length === 0) return;
    await req.query(`UPDATE tHE_SetSubj SET ${sets.join(", ")} WHERE acSubject = @acSubject`);
  },
};

// ─── Order (Narudžbine) ───────────────────────────────────────────────────────

export const orderService = {
  retrieve: async (params: OrderRetrieveRequest = {}): Promise<unknown[]> => {
    const pool = await getPool();
    const conditions: string[] = [];
    const req = pool.request();

    if (params.acKey)     { req.input("acKey", sql.VarChar, params.acKey);         conditions.push("h.acKey = @acKey"); }
    if (params.acDocType) { req.input("acDocType", sql.VarChar, params.acDocType); conditions.push("h.acDocType = @acDocType"); }
    if (params.anNo)      { req.input("anNo", sql.Int, params.anNo);               conditions.push("h.anNo = @anNo"); }

    const extraWhere = buildWhere(params.conditions);
    const where = conditions.length
      ? "WHERE " + conditions.join(" AND ")
      : extraWhere;

    const result = await req.query(`
      SELECT
        h.acKey, h.anNo, h.acDocType, h.acSubject,
        s.acName AS acSubjectName,
        h.adDate, h.acWarehouse, h.acStatus, h.acNote,
        f.acIdent, i.acName AS acIdentName,
        f.anQty, f.anPrice, f.anRebate, f.acDesc
      FROM tHE_OrderH h
      LEFT JOIN tHE_OrderF f ON f.acKey = h.acKey
      LEFT JOIN tHE_SetSubj s ON s.acSubject = h.acSubject
      LEFT JOIN tHE_SetItem i ON i.acIdent = f.acIdent
      ${where}
      ORDER BY h.adDate DESC, h.anNo DESC
    `);
    return result.recordset;
  },

  upsert: async (data: OrderCreateRequest): Promise<OrderCreateResponse> => {
    const pool = await getPool();
    const t = pool.transaction();
    await t.begin();

    try {
      // Generiši acKey
      const keyRes = await t.request().query(`
        SELECT TOP 1 anNo FROM tHE_OrderH
        WHERE acDocType = '${data.acDocType.replace(/'/g, "''")}'
        ORDER BY anNo DESC
      `);
      const anNo = (keyRes.recordset[0]?.anNo ?? 0) + 1;
      const acKey = `${data.acDocType}-${String(anNo).padStart(6, "0")}`;

      await t
        .request()
        .input("acKey", sql.VarChar, acKey)
        .input("anNo", sql.Int, anNo)
        .input("acDocType", sql.VarChar, data.acDocType)
        .input("acSubject", sql.VarChar, data.acSubject)
        .input("acWarehouse", sql.VarChar, data.acWarehouse ?? "")
        .input("adDate", sql.DateTime, data.adDate ? new Date(data.adDate) : new Date())
        .input("acNote", sql.VarChar, data.acDesc ?? "")
        .query(`
          INSERT INTO tHE_OrderH (acKey, anNo, acDocType, acSubject, acWarehouse, adDate, acNote)
          VALUES (@acKey, @anNo, @acDocType, @acSubject, @acWarehouse, @adDate, @acNote)
        `);

      for (const item of data.items) {
        await t
          .request()
          .input("acKey", sql.VarChar, acKey)
          .input("acIdent", sql.VarChar, item.acIdent)
          .input("anQty", sql.Decimal(18, 4), item.anQty)
          .input("anPrice", sql.Decimal(18, 4), item.anPrice ?? 0)
          .input("anRebate", sql.Decimal(18, 4), item.anRebate ?? 0)
          .input("acDesc", sql.VarChar, item.acDesc ?? "")
          .query(`
            INSERT INTO tHE_OrderF (acKey, acIdent, anQty, anPrice, anRebate, acDesc)
            VALUES (@acKey, @acIdent, @anQty, @anPrice, @anRebate, @acDesc)
          `);
      }

      await t.commit();
      return { acKey, anNo, status: "created" };
    } catch (err) {
      await t.rollback();
      throw err;
    }
  },

  deleteByKey: async (acKey: string): Promise<void> => {
    const pool = await getPool();
    const t = pool.transaction();
    await t.begin();
    try {
      await t.request().input("acKey", sql.VarChar, acKey).query(`DELETE FROM tHE_OrderF WHERE acKey = @acKey`);
      await t.request().input("acKey", sql.VarChar, acKey).query(`DELETE FROM tHE_OrderH WHERE acKey = @acKey`);
      await t.commit();
    } catch (err) {
      await t.rollback();
      throw err;
    }
  },
};

// ─── Move (Robni dokumenti) ───────────────────────────────────────────────────

export const moveService = {
  retrieve: async (params: MoveRetrieveRequest = {}): Promise<MoveDocument[]> => {
    const pool = await getPool();
    const conditions: string[] = [];
    const req = pool.request();

    if (params.acKey)     { req.input("acKey", sql.VarChar, params.acKey);         conditions.push("h.acKey = @acKey"); }
    if (params.acDocType) { req.input("acDocType", sql.VarChar, params.acDocType); conditions.push("h.acDocType = @acDocType"); }

    const extraWhere = buildWhere(params.conditions);
    const where = conditions.length
      ? "WHERE " + conditions.join(" AND ")
      : extraWhere;

    const result = await req.query(`
      SELECT
        h.acKey, h.anNo, h.acDocType, h.acSubject,
        s.acName AS acSubjectName,
        h.adDate, h.anAmount, h.acStatus, h.acWarehouse,
        f.acIdent, i.acName AS acIdentName,
        f.anQty, f.anPrice, f.anAmount AS anItemAmount
      FROM tHE_MoveH h
      LEFT JOIN tHE_MoveF f ON f.acKey = h.acKey
      LEFT JOIN tHE_SetSubj s ON s.acSubject = h.acSubject
      LEFT JOIN tHE_SetItem i ON i.acIdent = f.acIdent
      ${where}
      ORDER BY h.adDate DESC, h.anNo DESC
    `);
    return result.recordset as MoveDocument[];
  },

  insert: async (data: MoveInsertRequest): Promise<{ acKey: string }> => {
    const pool = await getPool();
    const t = pool.transaction();
    await t.begin();

    try {
      const keyRes = await t.request().query(`
        SELECT TOP 1 anNo FROM tHE_MoveH
        WHERE acDocType = '${data.acDocType.replace(/'/g, "''")}'
        ORDER BY anNo DESC
      `);
      const anNo = (keyRes.recordset[0]?.anNo ?? 0) + 1;
      const acKey = `${data.acDocType}-${String(anNo).padStart(6, "0")}`;

      const totalAmount = data.items.reduce((sum, i) => sum + i.anQty * (i.anPrice ?? 0), 0);

      await t
        .request()
        .input("acKey", sql.VarChar, acKey)
        .input("anNo", sql.Int, anNo)
        .input("acDocType", sql.VarChar, data.acDocType)
        .input("acSubject", sql.VarChar, data.acSubject ?? "")
        .input("acWarehouse", sql.VarChar, data.acWarehouse ?? "")
        .input("adDate", sql.DateTime, data.adDate ? new Date(data.adDate) : new Date())
        .input("anAmount", sql.Decimal(18, 4), totalAmount)
        .query(`
          INSERT INTO tHE_MoveH (acKey, anNo, acDocType, acSubject, acWarehouse, adDate, anAmount)
          VALUES (@acKey, @anNo, @acDocType, @acSubject, @acWarehouse, @adDate, @anAmount)
        `);

      for (const item of data.items) {
        const amount = item.anQty * (item.anPrice ?? 0);
        await t
          .request()
          .input("acKey", sql.VarChar, acKey)
          .input("acIdent", sql.VarChar, item.acIdent)
          .input("anQty", sql.Decimal(18, 4), item.anQty)
          .input("anPrice", sql.Decimal(18, 4), item.anPrice ?? 0)
          .input("anAmount", sql.Decimal(18, 4), amount)
          .query(`
            INSERT INTO tHE_MoveF (acKey, acIdent, anQty, anPrice, anAmount)
            VALUES (@acKey, @acIdent, @anQty, @anPrice, @anAmount)
          `);
      }

      await t.commit();
      return { acKey };
    } catch (err) {
      await t.rollback();
      throw err;
    }
  },

  delete: async (acKey: string): Promise<void> => {
    const pool = await getPool();
    const t = pool.transaction();
    await t.begin();
    try {
      await t.request().input("acKey", sql.VarChar, acKey).query(`DELETE FROM tHE_MoveF WHERE acKey = @acKey`);
      await t.request().input("acKey", sql.VarChar, acKey).query(`DELETE FROM tHE_MoveH WHERE acKey = @acKey`);
      await t.commit();
    } catch (err) {
      await t.rollback();
      throw err;
    }
  },
};
