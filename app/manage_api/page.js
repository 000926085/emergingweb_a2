import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { APIToggle } from "@/components/APIToggle"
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

    return (
        <div className="mx-3 my-3">
            <h1>Manage API</h1>
            <APIToggle />
        </div>
    );
}