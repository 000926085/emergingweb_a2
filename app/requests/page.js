import { getDb } from '../../lib/db';
import { LoanRequestForm } from "@/components/LoanRequestForm";

export default async function Requests() {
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