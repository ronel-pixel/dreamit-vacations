import { FormEvent, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { CredentialsModel } from "../../../Models/CredentialsModel";
import { authService } from "../../../Services/AuthService";
import { validateEmail, validatePassword } from "../../../Utils/AuthValidation";
import { notify } from "../../../Utils/Notify";
import "../Shared/AuthForm.css";

export function Login() {
    const navigate = useNavigate();
    const [credentials, setCredentials] = useState<CredentialsModel>({});

    async function submit(event: FormEvent) {
        event.preventDefault();
        try {
            validateEmail(credentials.email);
            validatePassword(credentials.password);
            const requestPayload: CredentialsModel = {
                email: credentials.email?.trim(),
                password: credentials.password
            };
            console.log("[Login] Request payload:", { ...requestPayload, password: requestPayload.password ? "***" : undefined });
            const user = await authService.login(requestPayload);
            console.log("[Login] Response user:", user);
            navigate("/vacations");
        }
        catch (err: any) {
            console.log("[Login] Failed:", err?.response?.data ?? err?.message ?? err);
            notify.error(err);
        }
    }

    return (
        <form className="AuthForm" onSubmit={submit}>
            <h2>Welcome Back</h2>
            <input required type="email" placeholder="Email" onChange={e => setCredentials({ ...credentials, email: e.target.value })} />
            <input required minLength={4} type="password" placeholder="Password" onChange={e => setCredentials({ ...credentials, password: e.target.value })} />
            <button>Login</button>
            <p>New here? <NavLink to="/register">Create account</NavLink></p>
        </form>
    );
}
