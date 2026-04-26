import { NavLink } from "react-router-dom";
import "./OceanState.css";

type OceanStateProps = {
    title: string;
    message: string;
    actionLabel?: string;
    actionTo?: string;
};

export function OceanState({ title, message, actionLabel, actionTo }: OceanStateProps) {
    return (
        <section className="OceanState">
            <h2>{title}</h2>
            <p>{message}</p>
            {actionLabel && actionTo && <NavLink to={actionTo}>{actionLabel}</NavLink>}
        </section>
    );
}
