import { getDb } from '@/lib/db';

export async function GET(request, {params}) {
    const {status} = await params;

    const db = await getDb();
    const res = await db.get(
        `SELECT enabled
        FROM api_settings
        WHERE route = 'statusRequests'`
    );

    if (!res.enabled) {
        return Response.json({ 
            error: "This endpoint is currently disabled" }, { status: 503 }
        );
    }

    const requests = await db.all(
        `SELECT *
        FROM loan_requests
        WHERE status = ?`,
        [status]
    );

    return Response.json( requests );
}