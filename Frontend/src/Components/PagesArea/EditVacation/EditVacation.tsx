import { appConfig } from "../../../Utils/AppConfig";
import { FormEvent, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { VacationModel } from "../../../Models/VacationModel";
import { vacationsService } from "../../../Services/VacationsService";
import { notify } from "../../../Utils/Notify";
import { validateVacation } from "../../../Utils/VacationValidation";
import "../Shared/AuthForm.css";
import "../Shared/VacationForm.css";

export function EditVacation() {
    const navigate = useNavigate();
    const params = useParams();
    const [vacation, setVacation] = useState<VacationModel>({});

    useEffect(() => {
        if (!params.id) return;
        loadVacation(Number(params.id));
    }, [params.id]);

    async function loadVacation(id: number) {
        try {
            const vacationFromApi = await vacationsService.getVacationById(id);
            setVacation(vacationFromApi);
        }
        catch (err: any) {
            notify.error(err);
        }
    }

    async function submit(event: FormEvent) {
        event.preventDefault();
        try {
            validateVacation(vacation, false);
            await vacationsService.updateVacation({ ...vacation, id: Number(params.id) });
            notify.success("Vacation updated.");
            navigate("/vacations");
        }
        catch (err: any) {
            notify.error(err);
        }
    }

    return (
        <form className="AuthForm VacationForm" onSubmit={submit}>
            <h2>Edit Vacation</h2>
            {!!vacation.imageName && <img src={appConfig.vacationImageUrl(vacation.imageName)} alt={vacation.destination ?? "Vacation"} />}
            <input required value={vacation.destination ?? ""} placeholder="Destination" onChange={e => setVacation({ ...vacation, destination: e.target.value })} />
            <textarea required value={vacation.description ?? ""} placeholder="Description" onChange={e => setVacation({ ...vacation, description: e.target.value })} />
            <input required type="date" value={vacation.startDate?.slice(0, 10) ?? ""} onChange={e => setVacation({ ...vacation, startDate: e.target.value })} />
            <input required type="date" value={vacation.endDate?.slice(0, 10) ?? ""} onChange={e => setVacation({ ...vacation, endDate: e.target.value })} />
            <input required type="number" min={0} max={10000} step="0.01" value={vacation.price ?? ""} placeholder="Price" onChange={e => setVacation({ ...vacation, price: Number(e.target.value) })} />
            <input type="file" accept="image/*" onChange={e => setVacation({ ...vacation, image: e.target.files?.[0] })} />
            <button>Save Changes</button>
        </form>
    );
}
