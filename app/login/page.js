import { LoginForm } from "@/components/LoginForm";

export default async function Requests() {
    return (
        <div className='mx-3'>
            <h1>Login</h1>
            <p>For Coordinators and Depot Staff</p>
            <LoginForm />
        </div>
    );
}