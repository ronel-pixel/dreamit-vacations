import { MouseEvent } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { VacationModel } from "../../../Models/VacationModel";
import { authService } from "../../../Services/AuthService";
import "./VacationCard.css";

type VacationCardProps = {
    vacation: VacationModel;
    onToggleLike: (vacation: VacationModel) => void;
    onDelete: (id: number) => void;
};

export function VacationCard({ vacation, onToggleLike, onDelete }: VacationCardProps) {
    const navigate = useNavigate();
    const isAdmin = authService.getUser()?.role === "admin";
    const imageUrl = !vacation.imageName
        ? ""
        : vacation.imageName.startsWith("http")
            ? vacation.imageName
            : `http://localhost:4000/assets/images/${vacation.imageName}`;
    function openDetails() { navigate(`/vacations/${vacation.id}`); }
    function stop(event: MouseEvent) { event.stopPropagation(); }
    return (
        <article className="VacationCard" onClick={openDetails}>
            {imageUrl && <img src={imageUrl} alt={vacation.destination} />}
            <h3>{vacation.destination}</h3>
            <p>{vacation.description}</p>
            <p>{vacation.startDate?.slice(0, 10)} - {vacation.endDate?.slice(0, 10)}</p>
            <p>${vacation.price}</p>
            <p>{vacation.likesCount ?? 0}</p>
            <footer>
                {isAdmin ? <>
                    <NavLink to={`/edit-vacation/${vacation.id}`} onClick={stop}>Edit</NavLink>
                    <button onClick={event => { stop(event); onDelete(vacation.id!); }}>Delete</button>
                </> : <>
                    <button className={`heart ${vacation.isLiked ? "liked" : ""}`} onClick={event => { stop(event); onToggleLike(vacation); }} aria-label="Toggle like">
                        ♥
                    </button>
                </>}
            </footer>
        </article>
    );
}
