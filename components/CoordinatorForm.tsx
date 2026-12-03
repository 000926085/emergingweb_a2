'use client'

import { useState } from "react"
import { updateLoanStatus } from "@/app/actions";
import { useRouter } from "next/navigation";

export function CoordinatorForm({request, hasDanger}) {
    const router = useRouter();
    const [decision, setDecision] = useState(request.status);
    const isApproved = decision === 'Approved';
    const isApproveBlocked = decision === 'Approved' && hasDanger;
    const [notes, setNotes] = useState(request?.notes ?? "");

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        if (!isApproved && !notes.trim()) {
            alert('Please provide notes for this request.');
            return;
        }

        const res = await updateLoanStatus(decision, notes, request);
        if (res.ok) { router.push("/manage_requests"); }
    }

    return (
        <div>
            <form onSubmit={handleSubmit}>
                <div className="row mb-3">
                    <fieldset className="mb-3">
                        <legend className="col-form-label pt-0">Decision</legend>

                        <div className="form-check form-check-inline">
                            <input
                                className="form-check-input"
                                type="radio"
                                id="approve"
                                name="decision"
                                value="Approved"
                                checked={decision === 'Approved'}
                                onChange={(e) => setDecision(e.target.value)}
                                required
                            />
                            <label className="form-check-label" htmlFor="approve">
                                Approve
                            </label>
                        </div>

                        <div className="form-check form-check-inline">
                            <input
                                className="form-check-input"
                                type="radio"
                                id="deny"
                                name="decision"
                                value="Denied"
                                checked={decision === 'Denied'}
                                onChange={(e) => setDecision(e.target.value)}
                            />
                            <label className="form-check-label" htmlFor="deny">
                                Deny
                            </label>
                        </div>
                    </fieldset>
                </div>

                <div className="mb-3">
                    <label htmlFor="notes" className="form-label">
                        Notes{' '}
                        {isApproved ? (
                            <small id="notes-help" className="form-text text-muted">
                            (Optional)
                            </small>
                        ) : (
                            <span className="text-danger">*</span>
                        )}
                    </label>

                    <textarea
                        className="form-control"
                        id="notes"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        required={!isApproved}
                    />
                </div>
                
                <button
                type="submit"
                disabled={isApproveBlocked}
                className={`btn ${isApproveBlocked ? 'btn-secondary' : 'btn-primary'} px-4 py-2`}
            >
                {decision === 'Denied' ? 'Submit Denial' : 'Submit Approval'}
            </button>
            </form>
        </div>
    );
}