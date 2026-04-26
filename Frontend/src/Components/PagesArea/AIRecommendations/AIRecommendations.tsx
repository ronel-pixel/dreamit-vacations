import { FormEvent, useState } from "react";
import { vacationsService } from "../../../Services/VacationsService";
import { notify } from "../../../Utils/Notify";
import "./AIRecommendations.css";

export function AIRecommendations() {
    const [destination, setDestination] = useState("");
    const [plan, setPlan] = useState("Your personalized plan will appear here.");
    async function submit(event: FormEvent) {
        event.preventDefault();
        if (!destination.trim()) return notify.error("Destination is required.");
        try { setPlan(await vacationsService.getAiRecommendation(destination)); }
        catch (err: any) { notify.error(err); }
    }
    return (
        <section className="AIRecommendations">
            <h2>AI Recommendations</h2>
            <form onSubmit={submit}><input value={destination} placeholder="Destination" onChange={e => setDestination(e.target.value)} /><button>Get Plan</button></form>
            <article className="plan">{plan}</article>
        </section>
    );
}
