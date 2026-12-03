'use server'

import crypto from "node:crypto"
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

export async function addRequest(input) {
    const trackingCode = crypto.randomBytes(6).toString("hex").toUpperCase();
    const status = "Pending";
    const department = Number(input.department);
    const itemRequested = Number(input.itemRequested);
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
                department,
                itemRequested,
                input.reason,
                input.neededFrom,
                input.neededUntil,
                status,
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
                department,
                itemRequested,
                reason: input.reason,
                needed_from: input.neededFrom,
                needed_until: input.neededUntil,
                status,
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