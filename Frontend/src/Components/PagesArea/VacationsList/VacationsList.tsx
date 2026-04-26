import { useEffect, useState } from "react";
import { VacationModel } from "../../../Models/VacationModel";
import { authService } from "../../../Services/AuthService";
import { VacationFilter, vacationsService } from "../../../Services/VacationsService";
import { notify } from "../../../Utils/Notify";
import { OceanState } from "../Shared/OceanState";
import { VacationCard } from "./VacationCard";
import "./VacationsList.css";

const pageSize = 9;

export function VacationsList() {
    const [vacations, setVacations] = useState<VacationModel[]>([]);
    const [page, setPage] = useState(1);
    const [filter, setFilter] = useState<VacationFilter>("all");
    const [loading, setLoading] = useState(false);
    const [failed, setFailed] = useState(false);
    const isAdmin = authService.getUser()?.role === "admin";
    const filtered = applyFilterAndSort(vacations, filter);
    const pagesCount = Math.max(1, Math.ceil(filtered.length / pageSize));
    const pagedVacations = filtered.slice((page - 1) * pageSize, page * pageSize);

    useEffect(() => { loadVacations(); }, []);
    useEffect(() => { if (page > pagesCount) setPage(pagesCount); }, [page, pagesCount]);

    async function loadVacations() {
        try {
            setLoading(true);
            const result = await vacationsService.getAllVacationsCached();
            setFailed(false);
            setVacations(result);
        }
        catch (err: any) {
            setFailed(true);
            notify.error(err);
        }
        finally {
            setLoading(false);
        }
    }

    async function toggleLike(vacation: VacationModel) {
        const previous = [...vacations];
        const shouldLike = !Boolean(vacation.isLiked);
        setVacations(current => current.map(v => {
            if (v.id !== vacation.id) return v;
            return {
                ...v,
                isLiked: shouldLike ? 1 : 0,
                likesCount: Math.max(0, (v.likesCount ?? 0) + (shouldLike ? 1 : -1))
            };
        }));
        try {
            await vacationsService.setLikeStatus(vacation.id!, shouldLike);
            vacationsService.setVacationsCache(applyFilterAndSort(
                previous.map(v => v.id === vacation.id ? {
                    ...v,
                    isLiked: shouldLike ? 1 : 0,
                    likesCount: Math.max(0, (v.likesCount ?? 0) + (shouldLike ? 1 : -1))
                } : v),
                "all"
            ));
        }
        catch (err: any) {
            setVacations(previous);
            vacationsService.setVacationsCache(previous);
            notify.error(err);
        }
    }

    async function deleteVacation(id: number) {
        if (!window.confirm("Delete this vacation permanently?")) return;
        try {
            await vacationsService.deleteVacation(id);
            notify.success("Vacation deleted.");
            const next = vacations.filter(v => v.id !== id);
            setVacations(next);
            vacationsService.setVacationsCache(next);
            if (pagedVacations.length === 1 && page > 1) setPage(page - 1);
        }
        catch (err: any) {
            notify.error(err);
        }
    }

    function changeFilter(nextFilter: VacationFilter) {
        setPage(1);
        setFilter(nextFilter);
    }

    return (
        <section className="VacationsList">
            <div className="toolbar">
                <button className={filter === "likes" ? "active" : ""} onClick={() => changeFilter("likes")}>My Likes</button>
                <button className={filter === "active" ? "active" : ""} onClick={() => changeFilter("active")}>Active Now</button>
                <button className={filter === "future" ? "active" : ""} onClick={() => changeFilter("future")}>Future Vacations</button>
                <button className={filter === "all" ? "active" : ""} onClick={() => changeFilter("all")}>All</button>
            </div>

            {loading && !vacations.length && <div className="grid skeleton-grid">{Array.from({ length: pageSize }).map((_, i) => <article key={i} className="VacationCard skeleton-card" />)}</div>}
            {failed && !loading && <OceanState title="Loading Error" message="Couldn't fetch vacations. Please try again." actionLabel="Retry" actionTo="/vacations" />}
            {!loading && !failed && <div className="grid">
                {pagedVacations.map(v => <VacationCard key={v.id} vacation={v} onToggleLike={toggleLike} onDelete={deleteVacation} />)}
            </div>}

            <div className="pager">
                <button disabled={page === 1} onClick={() => setPage(page - 1)}>Prev</button>
                <span>Page {page} / {pagesCount}</span>
                <button disabled={page >= pagesCount} onClick={() => setPage(page + 1)}>Next</button>
            </div>
            {isAdmin && <small>Admin mode: Edit/Delete enabled.</small>}
        </section>
    );
}

function applyFilterAndSort(vacations: VacationModel[], filter: VacationFilter): VacationModel[] {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const scoped = vacations.filter(v => {
        const start = new Date(v.startDate ?? "");
        const end = new Date(v.endDate ?? "");
        if (filter === "likes") return !!v.isLiked;
        if (filter === "active") return start <= today && end >= today;
        if (filter === "future") return start > today;
        return true;
    });
    return [...scoped].sort((a, b) => {
        const likedDelta = Number(Boolean(b.isLiked)) - Number(Boolean(a.isLiked));
        if (likedDelta !== 0) return likedDelta;
        return (a.startDate ?? "").localeCompare(b.startDate ?? "");
    });
}
