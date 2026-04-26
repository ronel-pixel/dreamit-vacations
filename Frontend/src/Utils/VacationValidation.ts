import { VacationModel } from "../Models/VacationModel";

/**
 * Validates vacation form business rules.
 * @param vacation The vacation data to validate.
 * @param isNew True for create flow, false for edit flow.
 */
export function validateVacation(vacation: VacationModel, isNew: boolean): void {
    if (!vacation.destination?.trim()) throw new Error("Destination is required.");
    if (!vacation.description?.trim()) throw new Error("Description is required.");
    if (!vacation.startDate) throw new Error("Start date is required.");
    if (!vacation.endDate) throw new Error("End date is required.");

    const price = Number(vacation.price);
    if (!Number.isFinite(price)) throw new Error("Price is required.");
    if (price < 0 || price > 10000) throw new Error("Price must be between 0 and 10,000.");

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(vacation.startDate);
    const end = new Date(vacation.endDate);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) throw new Error("Invalid travel dates.");
    if (end < start) throw new Error("End date must be equal to or later than start date.");
    if (isNew && start < today) throw new Error("New vacations cannot start in the past.");
}
