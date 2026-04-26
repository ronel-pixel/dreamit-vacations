import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { authService } from "../../../Services/AuthService";
import "./Header.css";

export function Header() {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const user = authService.getUser();
    const links = !user
        ? [{ to: "/login", label: "Login" }, { to: "/register", label: "Register" }]
        : user.role === "admin"
            ? [{ to: "/vacations", label: "Vacations" }, { to: "/add-vacation", label: "Add Vacation" }, { to: "/reports", label: "Reports" }, { to: "/csv-export", label: "CSV Export" }]
            : [{ to: "/vacations", label: "Vacations" }, { to: "/ai-recommend", label: "AI Recommendations" }, { to: "/mcp-chat", label: "MCP Chat" }];
    function logout() {
        authService.logout();
        setMenuOpen(false);
        navigate("/login");
    }

    function clickLogo() {
        if (authService.isAuthenticated()) navigate("/vacations");
    }

    return (
        <div className="Header">
            <button className="logo" onClick={clickLogo}>DreamIt</button>
            <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
            <nav className={menuOpen ? "open" : ""}>
                {links.map(link => <NavLink key={link.to} to={link.to} onClick={() => setMenuOpen(false)}>{link.label}</NavLink>)}
                {user && <button onClick={logout}>Logout</button>}
            </nav>
            <div className="meta">
                <span>enclave | ronel 2026</span>
                <small>{user ? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() : "Guest"}</small>
            </div>
        </div>
    );
}
