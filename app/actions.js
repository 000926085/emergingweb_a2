'use server'

import crypto from "node:crypto";
import { getDb } from '../lib/db';
import { redirect } from 'next/navigation';

export async function lookupStatus(rawCode) {
    if (typeof rawCode !== 'string' || !rawCode.trim()) {
        return;
    }

    const code = rawCode.trim();
    const db = await getDb();
    const request = await db.get(
        'SELECT tracking_code FROM loan_requests WHERE tracking_code = ?',
        [code]
    );

    if (!request) { 
        return {
            error: `A request with the tracking code '${rawCode}' does not exist.`
        }
    }

    redirect(`/statuses/${encodeURIComponent(code)}`);
}

export async function lookupRole(username) {
    const db = await getDb();
    const row = await db.get(
        `SELECT roles.name AS role_name 
        FROM accounts 
        JOIN roles ON accounts.role_id = roles.role_id 
        WHERE accounts.username = ?`,
        [username]
    );

    if (!row?.role_name) {
        return {
            error: `No role found for ${username}.`,
        };
    }

    return { role: row.role_name };
}

export async function addRequest(input) {
    const trackingCode = crypto.randomBytes(6).toString("hex").toUpperCase();
    const notes = input.notes ? input.notes : null;

    try {
        const db = await getDb();
        const result = await db.run(
            `INSERT INTO loan_requests (
                tracking_code,
                requestedBy,
                department,
                itemRequested,
                reason,
                needed_from,
                needed_until,
                status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                trackingCode,
                input.requestedBy,
                input.department,
                input.item_requested,
                input.reason,
                input.needed_from,
                input.needed_until,
                input.status
            ]
        );

        const id = result?.lastID ?? null;
        return {
            ok: true,
            request: {
                id,
                tracking_code: trackingCode,
                requestedBy: input.requestedBy,
                department: input.department,
                itemRequested: input.item_requested,
                reason: input.reason,
                needed_from: input.needed_from,
                needed_until: input.needed_until,
                status: input.status,
                picked: null,
                returned: null
            },
        };
    } catch (err) {
        console.error("Failed to insert loan request:", err);
        return {
            ok: false,
            error: "Could not save the loan request to the database.",
        };
    }
}

export async function updateLoanStatus(decision, notes, request) {
    const db = await getDb();

    try {
        await db.exec("BEGIN TRANSACTION");
        const current = await db.get(
            `SELECT l.id, l.status, l.itemRequested, i.stock, i.available
            FROM loan_requests l
            JOIN items i ON l.itemRequested = i.item_id
            WHERE l.id = ?`,
            [request.id]
        );

        if (!current) {
            await db.exec('ROLLBACK');
            return { ok: false, error: "Loan request not found." };
        } 

        const wasApproved = current.status === 'Approved';
        const isApproving = decision === 'Approved';
        const isDenyingApproved = decision === 'Denied' && wasApproved;

        if (isApproving && !wasApproved) {
            const updatedItem = await db.run(
                `UPDATE items
                 SET available = available - 1
                 WHERE item_id = ? AND available > 0`,
                [current.itemRequested]
            );

            if (updatedItem.changes === 0) {
                await db.exec('ROLLBACK');
                return {
                    ok: false,
                    error: "Cannot approve: no available units left for this item."
                };
            }
        } else if (isDenyingApproved) {
            await db.run(
                `UPDATE items
                 SET available = available + 1
                 WHERE item_id = ?`,
                [current.itemRequested]
            );
        }

        await db.run(
            `UPDATE loan_requests
             SET status = ?, notes = ?
             WHERE id = ?`,
            [decision, notes, current.id]
        );
        await db.exec('COMMIT');

        return {
            ok: true,
            message: "Loan updated successfully."
        };
    } catch (err) {
        await db.exec('ROLLBACK').catch(() => {});
        return {
            ok: false,
            error: "Could not update the loan request.",
        };
    }
}

export async function modifyPickupStatus(request) {
    const db = await getDb();

    try {
        await db.exec("BEGIN TRANSACTION");
        const current = await db.get(
            `SELECT l.id, l.status, l.itemRequested, i.stock, i.available
             FROM loan_requests l
             JOIN items i ON l.itemRequested = i.item_id
             WHERE l.id = ?`,
            [request.id]
        );

        if (!current) {
            await db.exec("ROLLBACK");
            return { ok: false, error: "Loan request not found." };
        }

        const pickedDate = new Date().toISOString().slice(0, 10);
        await db.run(
            `UPDATE loan_requests
             SET picked = ?
             WHERE id = ?`,
            [pickedDate, current.id]
        );

        await db.exec("COMMIT");
        return {
            ok: true,
            message: "Equipment checked out successfully."
        };
    } catch (err) {
        return {
            ok: false,
            error: "Could not update the loan request."
        }
    }
}

export async function modifyReturnStatus(request) {
    const db = await getDb();

    try {
        await db.exec("BEGIN TRANSACTION");

        const current = await db.get(
            `SELECT l.id, l.status, l.itemRequested, i.stock, i.available
             FROM loan_requests l
             JOIN items i ON l.itemRequested = i.item_id
             WHERE l.id = ?`,
            [request.id]
        );

        if (!current) {
            await db.exec("ROLLBACK");
            return { ok: false, error: "Loan request not found." };
        }

        const returnedDate = new Date().toISOString().slice(0, 10); 
        await db.run(
            `UPDATE loan_requests
             SET status = 'Returned', returned = ?
             WHERE id = ?`,
            [returnedDate, current.id]
        );

        await db.run(
            `UPDATE items
             SET available = MIN(stock, available + 1)
             WHERE item_id = ?`,
            [current.itemRequested]
        );

        await db.exec("COMMIT");
        return {
            ok: true,
            message: "Equipment returned successfully."
        };
    } catch (err) {
        await db.exec("ROLLBACK").catch(() => {});
        return {
            ok: false,
            error: "Could not update the loan request."
        };
    }
}