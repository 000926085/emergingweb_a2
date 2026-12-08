import { getDb } from '../../lib/db';
import { LoanRequestForm } from "@/components/LoanRequestForm";
import { getServerSession } from "next-auth";
import { authOptions } from "../api/auth/[...nextauth]/route";
import { LogoutLink } from "@/components/LogoutLink";

export default async function Requests() {
    const session = await getServerSession(authOptions);
    if (session) {
        return (
            <div style={{ textAlign: "center", marginTop: "3rem" }}>
                <h2>Access Denied</h2>
                <p>Authenticated users may not view this page. You must logout to become a Requester first.</p>
                <LogoutLink />
            </div>
        );
    }

    const db = await getDb();
    const departments = await db.all(
        'SELECT department_id, name FROM departments ORDER BY name ASC'
    );
    const items = await db.all(
        'SELECT * FROM items'
    )
    
    return (
        <div className='mx-3'>
            <h1>New Request Form</h1>
            <LoanRequestForm departments={departments} items={items} />
        </div>
    );
}