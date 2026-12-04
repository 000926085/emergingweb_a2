import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { getDb } from '../../lib/db';
import { modifyPickupStatus, modifyReturnStatus } from "@/app/actions";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import Link from 'next/link';

export const revalidate = 60;

export default async function ManageEquipment({searchParams}) {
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

    const resolvedParams = await searchParams;
    const isLoanClosed = resolvedParams?.closed === "true";

    const db = await getDb();
    const approvedRequests = await db.all(
        `SELECT l.*, i.name
        FROM loan_requests l
        JOIN items i ON l.itemRequested = i.item_id
        WHERE status = ?`,
        ["Approved"]
    );

    async function handleClick(formData) {
        "use server";

        const id = Number(formData.get("requestId"));
        const action = formData.get("action");

        if (action === "pickup") {
            await modifyPickupStatus({ id });
            revalidatePath("/manage_equipment");
            redirect("/manage_equipment"); 
        } else {
            await modifyReturnStatus({ id });
            revalidatePath("/manage_equipment");
            redirect("/manage_equipment?closed=true");
        }

        revalidatePath("/manage_equipment");
    }
    

    return (
        <div className="mx-3 my-3">
            <h1 className="mb-3">Manage Equipment</h1>

            {isLoanClosed && (
                <div className="alert alert-success" role="alert">
                    <strong>Success:</strong>
                    <p className="mb-0 mt-1">
                        The equipment has been checked in and the loan is now closed.
                    </p>
                </div>
            )}

            {approvedRequests.length > 0
            ? <div className="d-flex flex-column gap-2">
                {approvedRequests.map((r) => (
                    <div key={r.tracking_code} className="border rounded p-3">
                        <div className="row align-items-center">
                            <div className="col-md-5">
                                <div>{r.name}</div>
                                <small className="text-muted">
                                    {r.needed_from} to {r.needed_until}
                                </small>
                            </div>

                            <div className="col-md-4">
                                <div>Picked: {r.picked ?? "N/A"}</div>
                                <div>Returned: {r.returned ?? "N/A"}</div>
                            </div>

                            <div className="col-md-3 d-flex justify-content-md-end align-items-center gap-2 mt-2 mt-md-0">
                                {!r.picked && (
                                    <form action={handleClick}>
                                        <input type="hidden" name="requestId" value={r.id} />
                                        <input type="hidden" name="action" value="pickup" />
                                        <button type="submit" className="btn btn-primary btn-sm">
                                            Check Out
                                        </button>
                                    </form>
                                )}
                                {r.picked && (
                                    <form action={handleClick}>
                                        <input type="hidden" name="requestId" value={r.id} />
                                        <input type="hidden" name="action" value="return" />
                                        <button type="submit" className="btn btn-success btn-sm">
                                            Check In
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            : <p>There are no approved loan requests at this time.</p>}
        </div>
    );
}