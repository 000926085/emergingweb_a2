import { getDb } from '@/lib/db';

export async function GET() {
    const db = await getDb();
    const requests = await db.all(
        `SELECT *
        FROM loan_requests`
    );

    return Response.json( requests );
}