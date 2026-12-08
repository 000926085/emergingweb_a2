"use client";

import { signOut } from "next-auth/react";

export function LogoutLink() {
    return (
        <span
            style={{ textDecoration: 'underline', color: 'blue', cursor: 'pointer' }}
            onClick={() => signOut({ callbackUrl: '/' })}
        >
            Logout
        </span>
    );
}