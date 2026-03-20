import { NextRequest } from "next/server";
import { withPantheon } from "@/lib/pantheon/middleware";
import { getPool } from "@/lib/db/connection";

// GET /api/pantheon/schema?table=tHE_SetItem
export const GET = withPantheon(async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);
  const table = searchParams.get("table");

  const pool = await getPool();

  if (table) {
    // Kolone za konkretnu tabelu
    const result = await pool.request().query(`
      SELECT
        COLUMN_NAME,
        DATA_TYPE,
        CHARACTER_MAXIMUM_LENGTH,
        IS_NULLABLE
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = '${table.replace(/'/g, "''")}'
      ORDER BY ORDINAL_POSITION
    `);
    return result.recordset;
  }

  // Lista svih tabela
  const result = await pool.request().query(`
    SELECT TABLE_NAME
    FROM INFORMATION_SCHEMA.TABLES
    WHERE TABLE_TYPE = 'BASE TABLE'
    ORDER BY TABLE_NAME
  `);
  return result.recordset;
});
