import { FormEvent, useState } from "react";
import { vacationsService } from "../../../Services/VacationsService";
import { notify } from "../../../Utils/Notify";
import "./MCPChat.css";

export function MCPChat() {
    const [question, setQuestion] = useState("");
    const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
    async function submit(event: FormEvent) {
        event.preventDefault();
        if (!question.trim()) return;
        const userText = question.trim();
        setQuestion("");
        setMessages(prev => [...prev, { role: "user", text: userText }]);
        try { const answer = await vacationsService.askMcp(userText); setMessages(prev => [...prev, { role: "assistant", text: answer }]); }
        catch (err: any) { notify.error(err); }
    }
    return (
        <section className="MCPChat">
            <h2>MCP Chat</h2>
            <div className="messages">{messages.map((m, i) => <p key={i}><strong>{m.role === "user" ? "You" : "MCP"}:</strong> {m.text}</p>)}</div>
            <form onSubmit={submit}><input value={question} placeholder="Ask about the database..." onChange={e => setQuestion(e.target.value)} /><button>Send</button></form>
        </section>
    );
}
