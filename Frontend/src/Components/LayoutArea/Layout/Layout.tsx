import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Footer } from "../Footer/Footer";
import { Header } from "../Header/Header";
import { Routing } from "../Routing/Routing";
import "./Layout.css";

export function Layout() {
    const location = useLocation();
    const isAuth = location.pathname === "/login" || location.pathname === "/register";
    const isDetails = /^\/vacations\/[^/]+$/.test(location.pathname);
    const backgroundState = isAuth ? "bg-auth" : isDetails ? "bg-details" : "bg-list";
    const detailsImage = "https://images.unsplash.com/photo-1502726299822-6f583f972e02?w=1400&auto=format&fit=crop&q=70";

    useEffect(() => {
        const preload = new Image();
        preload.src = detailsImage;
        const nodes = Array.from(document.querySelectorAll("main section, .AuthForm, .VacationCard, .FeaturePage"));
        nodes.forEach(node => node.setAttribute("data-reveal", ""));
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) entry.target.classList.add("is-visible");
            });
        }, { threshold: 0.16 });
        nodes.forEach(node => observer.observe(node));
        return () => observer.disconnect();
    }, [location.pathname]);

    return (
        <div className={`Layout ${backgroundState}`}>
            <header>
                <Header />
            </header>

            <main>
                <Routing />
            </main>
            <Footer />
        </div>
    );
}
