'use client'

import { signIn, useSession } from "next-auth/react";
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation";

interface LoginFormState {
    username: string;
    password: string;
}

export function LoginForm() {
    const [formData, setFormData] = useState<LoginFormState>({
        username: "",
        password: ""
    });

    const router = useRouter();
    const { status } = useSession();
    useEffect(() => {
        if (status === "authenticated" && !formData.username && !formData.password) {
            router.push("/");
        }
    }, [status, router, formData]);

    const updateField = (
        field: keyof LoginFormState, 
        value: string
    ) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const res = await signIn("credentials", {
            redirect: false,
            username: formData.username,
            password: formData.password,
        });
        if (!res.error) router.push("/");
        else alert("Invalid credentials, please try again.");
    }

    return (
        <div>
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