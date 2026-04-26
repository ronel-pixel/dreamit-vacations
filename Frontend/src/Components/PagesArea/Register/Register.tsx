import { FormEvent, useState } from "react";
import { useNavigate, NavLink } from "react-router-dom";
import { UserModel } from "../../../Models/UserModel";
import { authService } from "../../../Services/AuthService";
import { requireField, validateEmail, validatePassword } from "../../../Utils/AuthValidation";
import { notify } from "../../../Utils/Notify";
import "../Shared/AuthForm.css";

export function Register() {
    const navigate = useNavigate();
    const [user, setUser] = useState<UserModel>({ role: "user" });

    async function submit(event: FormEvent) {
        event.preventDefault();
        try {
            requireField(user.firstName, "First name");
            requireField(user.lastName, "Last name");
            validateEmail(user.email);
            validatePassword(user.password);
            console.log("[Register] Request payload:", { ...user, password: user.password ? "***" : undefined });
            const registeredUser = await authService.register(user);
            console.log("[Register] Response user:", registeredUser);
            navigate("/vacations");
        }
        catch (err: any) {
            console.log("[Register] Failed:", err?.response?.data ?? err?.message ?? err);
            notify.error(err);
        }
    }

    return (
        <form className="AuthForm" onSubmit={submit}>
            <h2>Create Account</h2>
            <input required placeholder="First Name" onChange={e => setUser({ ...user, firstName: e.target.value })} />
            <input required placeholder="Last Name" onChange={e => setUser({ ...user, lastName: e.target.value })} />
            <input required type="email" placeholder="Email" onChange={e => setUser({ ...user, email: e.target.value })} />
            <input required minLength={4} type="password" placeholder="Password (min 4 chars)" onChange={e => setUser({ ...user, password: e.target.value })} />
            <button>Register</button>
            <p>Already have an account? <NavLink to="/login">Login</NavLink></p>
        </form>
    );
}
