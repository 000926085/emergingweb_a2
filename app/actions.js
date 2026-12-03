'use server'

import crypto from "node:crypto";
const bcrypt = require('bcrypt');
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

export async function attemptLogin(formData) {
    const username = formData.username
    const rawPassword = formData.password

    const db = await getDb();
    const account = await db.get(
        "SELECT * FROM accounts WHERE username = ?",
        [username]
    );

    if (!account) {
        return {
            ok: false,
            error: "Invalid credentials."
        }
    }

    const isPasswordValid = await bcrypt.compare(rawPassword, account.password);
    if (!isPasswordValid) {
        return {
            ok: false,
            error: "Invalid credentials."
        };
    }

    return { ok: true };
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