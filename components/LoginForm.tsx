'use client'

import { useState } from "react"
import { attemptLogin } from "@/app/actions";
import { error } from "node:console";

interface LoginFormState {
    username: string;
    password: string;
}

export function LoginForm() {
    const [errors, setErrors] = useState<string>("");
    const [formData, setFormData] = useState<LoginFormState>({
        username: "",
        password: ""
    });

    const updateField = (
        field: keyof LoginFormState, 
        value: string
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();
        setErrors("");

        const result = await attemptLogin(formData);
        if (!result.ok) {
            setErrors(result.error);
            return;
        }
    }

    return (
        <div>
            {errors.length > 0 && (
                <div className="alert alert-danger" role="alert">
                    <p>{errors}</p>
                </div>
            )}
        
            <form onSubmit={handleSubmit}>
                <div className="row mb-3">
                    <div className="col">
                        <label htmlFor="username">Username</label>
                        <input 
                            type="text" 
                            className="form-control" 
                            id="username" 
                            value={formData.username}
                            onChange={(e) => updateField("username", e.target.value)}
                        />
                    </div>
                </div>

                <div className="row mb-3">
                    <div className="col">
                        <label htmlFor="password">Password</label>
                        <input 
                            type="password" 
                            className="form-control" 
                            id="password" 
                            value={formData.password}
                            onChange={(e) => updateField("password", e.target.value)}
                        />
                    </div>
                </div>
                    
                <button type="submit"className="border rounded px-4 py-2">
                    Login
                </button>
            </form>
        </div>
    );
}