import { getDb } from '@/lib/db';

export async function GET() {
    const db = await getDb();
    const res = await db.get(
        `SELECT enabled
        FROM api_settings
        WHERE route = 'allRequests'`
    );

    if (!res.enabled) {
        return Response.json({ 
            error: "This endpoint is currently disabled" }, { status: 503 }
        );
    }

    const requests = await db.all(
        `SELECT *
        FROM loan_requests`
    );

    return Response.json( requests );
}