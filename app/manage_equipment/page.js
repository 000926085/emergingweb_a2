import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { getDb } from '../../lib/db';
import Link from 'next/link';

export default async function ManageEquipment() {
    const session = await getServerSession(authOptions);
    if (!session) {
        return (
            <div style={{ textAlign: "center", marginTop: "3rem" }}>
                <h2>Access Denied</h2>
                <p>You must be logged in as Depot Staff to view this page.</p>
                <Link href="/login">Go to Login</Link>
            </div>
        );
    }

    const db = await getDb();
    const approvedRequests = await db.all(
        `SELECT l.*, i.name
        FROM loan_requests l
        JOIN items i ON l.itemRequested = i.item_id
        WHERE status = ?`,
        ["Approved"]
    );

    return (
        <div className="mx-3 my-3">
            <h1 className="mb-3">Manage Equipment</h1>

            <div className="d-flex flex-column gap-2">
                {approvedRequests.map((r) => (
                    <div key={r.tracking_code} className="border rounded p-3 d-flex justify-content-between align-items-center">
                        <div>
                            <div>
                                {r.name}
                            </div>
                            <small className="text-muted">
                                {r.needed_from} to {r.needed_until}
                            </small>
                        </div>

                        <div>
                            <div>
                                Picked: {r.picked ?? "N/A"}
                            </div>
                            <div>
                                Returned: {r.returned ?? "N/A"}
                            </div>
                        </div>

                        <div className="d-flex align-items-center gap-2">
                            <Link
                                href={`/manage_equipment/${encodeURIComponent(r.tracking_code)}`}
                                className="btn btn-primary btn-sm"
                                role="button"
                            >
                                Check In
                            </Link>

                            {r.picked === null ? (
                                <button type="button" className="btn btn-primary btn-sm" disabled>
                                    Check Out
                                </button>
                            ) : (
                                <Link
                                    href={`/manage_equipment/${encodeURIComponent(r.tracking_code)}`}
                                    className="btn btn-primary btn-sm"
                                    role="button"
                                >
                                    Check Out
                                </Link>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}