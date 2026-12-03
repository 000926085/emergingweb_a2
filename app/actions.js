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
                status,
                notes
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                trackingCode,
                input.requestedBy,
                input.department,
                input.item_requested,
                input.reason,
                input.needed_from,
                input.needed_until,
                input.status,
                notes,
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
                returned: null,
                notes,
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
    try {
        const db = await getDb();
        const result = await db.run(
            `UPDATE loan_requests
            SET status = ?, notes = ?
            WHERE id = ?`, [decision, notes, request.id]
        );

        return {
            ok: true,
            message: "Loan updated successfully."
        }
    } catch (err) {
        return {
            ok: false,
            error: "Could not update the loan request.",
        };
    }
}