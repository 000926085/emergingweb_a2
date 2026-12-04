import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { getDb } from '../../lib/db';
import Link from 'next/link';

export default async function ManageRequests() {
    const session = await getServerSession(authOptions);
    if (!session) {
        return (
            <div style={{ textAlign: "center", marginTop: "3rem" }}>
                <h2>Access Denied</h2>
                <p>You must be logged in as a Coordinator to view this page.</p>
                <Link href="/login">Go to Login</Link>
            </div>
        );
    }

    const db = await getDb();
    const requests = await db.all(
        `SELECT r.*, i.name AS itemName, d.name AS departmentName 
        FROM loan_requests r
        JOIN items i ON r.itemRequested = i.item_id
        JOIN departments d ON r.department = d.department_id
        WHERE r.status != 'Returned'`
    );

    return (
        <div className="mx-3 my-3">
            <h1 className="mb-3">Manage Requests</h1>
    
            {requests.length > 0 
            ? <div className="d-flex flex-column gap-2">
                {requests.map((r) => (
                    <div key={r.tracking_code} className="border rounded p-3 d-flex justify-content-between align-items-center">
                        <div>
                            <div>
                                <strong>{r.tracking_code}</strong> — {r.requestedBy} ({r.departmentName} Dept.)
                            </div>
                            <div>
                                {r.itemName}: {r.reason}
                            </div>
                            <small className="text-muted">
                                {r.needed_from} to {r.needed_until}
                            </small>
                        </div>

                        <div className="d-flex align-items-center gap-2">
                            <span
                                className={`border rounded px-2 py-1 ${
                                    r.status === 'Approved'
                                    ? 'text-success'
                                    : r.status === 'Denied'
                                    ? 'text-danger'
                                    : 'text-secondary'
                                }`}
                                >
                                {r.status}
                            </span>
                            <Link
                                href={`/manage_requests/${encodeURIComponent(r.tracking_code)}`}
                                className="btn btn-primary btn-sm"
                                role="button"
                            >
                                Manage
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
            : <p>There are no outgoing loan requests at this time.</p>}
        </div>
    );
}