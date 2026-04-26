import "./Footer.css";

export function Footer() {
    return (
        <footer className="Footer">
            <span>DreamIt © 2026</span>
            <nav aria-label="Social links">
                <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">◉</a>
                <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X">✦</a>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">◆</a>
            </nav>
        </footer>
    );
}
