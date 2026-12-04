import { getDb } from '@/lib/db';

export async function GET() {
  const db = await getDb();
  const rows = await db.all(
    `SELECT route, enabled 
    FROM api_settings`
  );

  return Response.json(rows);
}

export async function PATCH(request) {
  const { route, enabled } = await request.json();
  const db = await getDb();
  await db.run(
    `UPDATE api_settings 
    SET enabled = ? 
    WHERE route = ?`, 
    [enabled ? 1 : 0, route]);

  return Response.json({ route, enabled });
}