import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { VacationModel } from "../../../Models/VacationModel";
import { vacationsService } from "../../../Services/VacationsService";
import { notify } from "../../../Utils/Notify";
import { validateVacation } from "../../../Utils/VacationValidation";
import "../Shared/AuthForm.css";
import "../Shared/VacationForm.css";

export function AddVacation() {
    const navigate = useNavigate();
    const [vacation, setVacation] = useState<VacationModel>({});

    async function submit(event: FormEvent) {
        event.preventDefault();
        try {
            validateVacation(vacation, true);
            await vacationsService.addVacation(vacation);
            notify.success("Vacation added.");
            navigate("/vacations");
        }
        catch (err: any) {
            notify.error(err);
        }
    }

    return (
        <form className="AuthForm VacationForm" onSubmit={submit}>
            <h2>Add Vacation</h2>
            <input required placeholder="Destination" onChange={e => setVacation({ ...vacation, destination: e.target.value })} />
            <textarea required placeholder="Description" onChange={e => setVacation({ ...vacation, description: e.target.value })} />
            <input required type="date" onChange={e => setVacation({ ...vacation, startDate: e.target.value })} />
            <input required type="date" onChange={e => setVacation({ ...vacation, endDate: e.target.value })} />
            <input required type="number" min={0} max={10000} step="0.01" placeholder="Price" onChange={e => setVacation({ ...vacation, price: Number(e.target.value) })} />
            <input required type="file" accept="image/*" onChange={e => setVacation({ ...vacation, image: e.target.files?.[0] })} />
            <button>Add Vacation</button>
        </form>
    );
}
