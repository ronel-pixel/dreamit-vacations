import { VacationModel } from "../../../Models/VacationModel";
import "./VacationDetails.css";

type VacationDetailsViewProps = {
    vacation: VacationModel | null;
    onBack: () => void;
};

export function VacationDetailsView({ vacation, onBack }: VacationDetailsViewProps) {
    if (!vacation) return <p>Loading vacation...</p>;
    return (
        <section className="VacationDetails">
            <div className="overlay">
                <h2>{vacation.destination}</h2>
                <p>{vacation.description}</p>
                <p>{vacation.startDate?.slice(0, 10)} - {vacation.endDate?.slice(0, 10)}</p>
                <p>${vacation.price}</p>
                {!!vacation.bookingUrl && <a className="book-link" href={vacation.bookingUrl} target="_blank" rel="noreferrer">Book Your Stay</a>}
                <button onClick={onBack}>Back to Shore</button>
            </div>
        </section>
    );
}
