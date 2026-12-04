import { getDb } from '@/lib/db';

export async function GET(reqest, {params}) {
    const {status} = await params;

    const db = await getDb();
    const requests = await db.all(
        `SELECT *
        FROM loan_requests
        WHERE status = ?`,
        [status]
    );

    return Response.json( requests );
}