import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { VacationModel } from "../../../Models/VacationModel";
import { vacationsService } from "../../../Services/VacationsService";
import { notify } from "../../../Utils/Notify";
import { OceanState } from "../Shared/OceanState";
import { VacationDetailsView } from "./VacationDetailsView";

export function VacationDetails() {
    const navigate = useNavigate();
    const params = useParams();
    const [vacation, setVacation] = useState<VacationModel | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const id = Number(params.id);
        if (!id) {
            navigate("/vacations");
            return;
        }
        const cached = vacationsService.getCachedVacationById(id);
        if (cached) setVacation(cached);
        vacationsService.getVacationById(id).then(v => {
            setFailed(false);
            setVacation(v);
        }).catch(err => {
            setFailed(true);
            notify.error(err);
        });
    }, [params.id, navigate]);

    if (failed) return <OceanState title="Loading Error" message="We couldn't load this destination right now." actionLabel="Back to Vacations" actionTo="/vacations" />;
    if (!vacation) return <OceanState title="Loading..." message="Preparing your underwater view." />;
    return <VacationDetailsView vacation={vacation} onBack={() => navigate("/vacations")} />;
}
