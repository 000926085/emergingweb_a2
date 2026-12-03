import { getDb } from '@/lib/db';
import { CoordinatorForm } from "@/components/CoordinatorForm"

export default async function Requests({params}) {
    const { code } = await params;
    const decodedCode = decodeURIComponent(code);
    const db = await getDb();

    const request = await db.get(
        `SELECT l.*, i.name AS item_name, i.stock 
         FROM loan_requests l 
         JOIN items i ON l.itemRequested = i.item_id
         WHERE l.tracking_code = ?`,
        [decodedCode]
    );
    
    const approvedStats = await db.get(
        `SELECT COUNT(*) as approved_count
         FROM loan_requests
         WHERE itemRequested = ? 
            AND status = 'Approved' 
            AND tracking_code != ?`,
        [request.itemRequested, decodedCode]
    );
    const totalStock = request.stock ?? 0;
    const currentlyApproved = approvedStats?.approved_count ?? 0;
    const stockAfterApproval = totalStock - currentlyApproved - 1;

    const warnings = [];
    const dangers = [];
    
    if (stockAfterApproval < 0) {
        dangers.push(
            `Out of Stock: There are ${totalStock} total units of ${request.item_name} and ${currentlyApproved} are already approved. No units remain to approve this request.`
        );
    } else if (stockAfterApproval <= 1) {
        warnings.push(
            `Low Stock: There are ${totalStock} total units of ${request.item_name} (${currentlyApproved} currently approved). Approving this request will leave ${stockAfterApproval} unit(s) available.`
        );
    }

    const until = new Date(request.needed_until).getTime();
    const from = new Date(request.needed_from).getTime();
    const diffInDays = (until - from) / (1000 * 60 * 60 * 24);
    if (diffInDays > 14) {
        warnings.push(
            `Long Rental: This request spans ${diffInDays} days (${request.needed_from} to ${request.needed_until}).`
        );
    }

    return (
        <div className='mx-3'>
            <h1>Reviewing Request: {code}</h1>
            
            {dangers.length > 0 && (
                <div className="alert alert-danger" role="alert">
                    <strong>Cannot Approve:</strong>
                    <ul className="mb-0 mt-1">
                        {dangers.map((msg, idx) => (
                            <li key={idx}>{msg}</li>
                        ))}
                    </ul>
                </div>
            )}

            {warnings.length > 0 && (
                <div className="alert alert-warning" role="alert">
                    <strong>Warnings:</strong>
                    <ul className="mb-0 mt-1">
                        {warnings.map((msg, idx) => (
                            <li key={idx}>{msg}</li>
                        ))}
                    </ul>
                </div>
            )}

            <CoordinatorForm request={request} hasDanger={dangers.length > 0}/>
        </div>
    );
}

export async function generateStaticParams() 
{
    const db = await getDb();
    const requests = await db.all(
        'SELECT tracking_code FROM loan_requests ORDER BY id DESC LIMIT 50'
    );
 
    return requests.map((req) => ({
        code: req.tracking_code,
    }));
}