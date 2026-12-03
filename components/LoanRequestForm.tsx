'use client'

import { addRequest } from "../app/actions";
import { useState } from "react"
import { LoanRequest } from "../types/loan"
import type { Department } from "@/types/department"
import type { Item } from "@/types/item"

interface LoanRequestFormProps {
    departments: Department[];
    items: Item[];
}

interface LoanRequestFormState {
    requestedBy: string;
    department: string;
    itemRequested: string;
    reason: string;
    neededFrom: string;
    neededUntil: string;
    notes: string;
}

const initialFormState: LoanRequestFormState = {
    requestedBy: "",
    department: "",
    itemRequested: "",
    reason: "",
    neededFrom: "",
    neededUntil: "",
    notes: "",
};

export function LoanRequestForm({departments, items}: LoanRequestFormProps) {
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [errors, setErrors] = useState<string[]>([]);
    const [formData, setFormData] = useState<LoanRequestFormState>({
        requestedBy: "",
        department: "",
        itemRequested: "",
        reason: "",
        neededFrom: "",
        neededUntil: "",
        notes: "",
    });

    const updateField = (
        field: keyof LoanRequestFormState, 
        value: string
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
        if (successMessage) setSuccessMessage(null);
    };

    function toLoanRequestPayload(form: LoanRequestFormState): LoanRequest {
        const trimmedNotes = form.notes.trim();

        return {
            date: new Date(),
            requestedBy: form.requestedBy.trim(),
            department: Number(form.department),
            item_requested: Number(form.itemRequested),
            reason: form.reason.trim(),
            needed_from: form.neededFrom.trim(),
            needed_until: form.neededUntil.trim(),
            status: "Pending",
            ...(trimmedNotes ? { notes: trimmedNotes } : {}),
        };
    }

    function validateForm(): string[] {
        const validationErrors: string[] = [];

        const requestedBy = formData.requestedBy.trim()
        if (requestedBy.length < 1 || requestedBy.length > 50) {
            validationErrors.push(
                "Requested By must be between 1 and 50 characters."
            );
        }

        const department = formData.department
        if (department === "") {
            validationErrors.push(
                "A department must be selected."
            );
        }

        const itemRequested = formData.itemRequested
        if (itemRequested === "") {
            validationErrors.push(
                "An item must be selected."
            );
        }

        const reason = formData.reason
        if (reason === "") {
            validationErrors.push(
                "A reason for your request must be provided."
            );
        }

        const neededFrom = new Date(`${formData.neededFrom}T00:00:00`);
        const neededUntil = new Date(`${formData.neededUntil}T00:00:00`);
        const fromIsValid = !Number.isNaN(neededFrom.getTime())
        const untilIsValid = !Number.isNaN(neededUntil.getTime())

        if (!fromIsValid) {
            validationErrors.push(
                "Needed From is not a valid date."
            );
        }
        if (!untilIsValid) {
            validationErrors.push(
                "Needed Until is not a valid date."
            );
        }

        if (fromIsValid && untilIsValid && neededUntil < neededFrom) {
            validationErrors.push(
                "Needed Until cannot be earlier than Needed From."
            );
        }

        return validationErrors;
    }

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const validationErrors = validateForm();
        if (validationErrors.length > 0) {
            setErrors(validationErrors);
            setSuccessMessage(null);
            return;
        }

        setErrors([]);
        setSuccessMessage(null);

        try {
            const payload: LoanRequest = toLoanRequestPayload(formData);
            const result = await addRequest(payload);

            if (!result?.ok) {
                setErrors([result?.error ?? "Could not save the loan request."]);
                return;
            }
            
            setFormData(initialFormState);
            setSuccessMessage(
                `Loan request submitted successfully! Tracking code: ${result.request.tracking_code}`
            );
        } catch {
            setErrors(["An unexpected error occurred while submitting the request."]);
            return;
        }
    }

    return (
        <div>
            {errors.length > 0 && (
                <div className="alert alert-danger" role="alert">
                    <ul className="mb-0">
                        {errors.map((error, index) => (
                            <li key={index}>{error}</li>
                        ))}
                    </ul>
                </div>
            )}
            {successMessage && (
                <div className="alert alert-success" role="alert">
                    {successMessage}
                </div>
            )}
            <form onSubmit={handleSubmit}>
                <div className="row mb-3">
                    <div className="col">
                        <label htmlFor="requestedBy">Requested By</label>
                        <input 
                            type="text" 
                            className="form-control" 
                            id="requestedBy" 
                            value={formData.requestedBy}
                            onChange={(e) => updateField("requestedBy", e.target.value)}
                        />
                    </div>
                    <div className="col">
                        <label htmlFor="department">Department</label>
                        <select
                            className="form-select"
                            id="department"
                            value={formData.department}
                            onChange={(e) => updateField("department", e.target.value)}
                        >
                            <option value="">Select a department...</option>
                            {departments.map((dept) => (
                                <option key={dept.department_id} value={String(dept.department_id)}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="row mb-3">
                    <div className="col">
                        <label htmlFor="itemRequested">Item Requested</label>
                        <select
                            className="form-select"
                            id="itemRequested"
                            value={formData.itemRequested}
                            onChange={(e) => updateField("itemRequested", e.target.value)}
                        >
                            <option value="">Select an item...</option>
                            {items.map((item) => (
                                <option key={item.item_id} value={String(item.item_id)}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="row mb-3">
                    <div className="col">
                        <label htmlFor="reason">Reason</label>
                        <textarea 
                            className="form-control" 
                            id="reason" 
                            value={formData.reason}
                            onChange={(e) => updateField("reason", e.target.value)}
                        />
                    </div>
                </div>

                <div className="row mb-3">
                    <div className="col">
                        <label htmlFor="neededFrom">Needed From</label>
                        <input 
                            type="date" 
                            className="form-control" 
                            id="neededFrom" 
                            value={formData.neededFrom}
                            onChange={(e) => updateField("neededFrom", e.target.value)}
                        />
                    </div>
                    <div className="col">
                        <label htmlFor="neededUntil">Needed Until</label>
                        <input 
                            type="date" 
                            className="form-control" 
                            id="neededUntil" 
                            value={formData.neededUntil}
                            onChange={(e) => updateField("neededUntil", e.target.value)}
                        />
                    </div>
                </div>

                <div className="row mb-3">
                    <div className="col">
                        <label htmlFor="notes">Notes&nbsp;</label>
                        <small id="notes" className="form-text text-muted">(Optional)</small>
                        <textarea 
                            className="form-control" 
                            id="notes" 
                            value={formData.notes}
                            onChange={(e) => updateField("notes", e.target.value)}
                        />
                    </div>
                </div>
                <button type="submit"className="border rounded px-4 py-2">
                    Submit Loan Request
                </button>
            </form>
        </div>
    );
}