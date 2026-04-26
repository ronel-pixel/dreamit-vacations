import { dal } from "../2-utils/dal";
import { ResourceNotFoundError, ValidationError } from "../3-models/client-errors";
import VacationModel from "../3-models/VacationModel";
import { validateVacation } from "../3-models/VacationModel";

/**
 * Converts any date-like value into YYYY-MM-DD format.
 * @param value Date string or date object.
 * @returns Date formatted as YYYY-MM-DD.
 */
function toMysqlDate(value: string | Date): string {
    const date = new Date(value);
    return date.toISOString().split("T")[0];
}

/**
 * Retrieves paginated vacations with likes count and current user like-state.
 * @param userId The authenticated user id.
 * @param offset Pagination offset.
 * @param pageSize Number of vacations per page.
 * @returns Vacations list and total count.
 */
async function getAllVacations(userId: string, offset: number = 0, pageSize: number = 9): Promise<{ vacations: VacationModel[]; totalCount: number; }> {
    const sql = `
    SELECT
            V.id,
            V.destination,
            V.description,
            DATE_FORMAT(V.start_date, '%Y-%m-%d') AS startDate,
            DATE_FORMAT(V.end_date, '%Y-%m-%d') AS endDate,
            V.price,
            V.image_name AS imageName,
            V.booking_url AS bookingUrl,
            V.category,
            COUNT(L.vacation_id) AS likesCount,
            MAX(CASE WHEN UL.user_id IS NULL THEN 0 ELSE 1 END) AS isLiked
        FROM vacations AS V
        LEFT JOIN likes AS L ON V.id = L.vacation_id
        LEFT JOIN likes AS UL ON V.id = UL.vacation_id AND UL.user_id = ?
        GROUP BY V.id
        ORDER BY V.start_date ASC
        LIMIT ? OFFSET ?
        `;

    const vacations = await dal.execute(sql, [userId, pageSize, offset]) as VacationModel[];
    const countRows = await dal.execute("SELECT COUNT(*) AS totalCount FROM vacations") as { totalCount: number; }[];
    return { vacations, totalCount: countRows[0]?.totalCount ?? 0 };
}

/**
 * Retrieves a single vacation by id.
 * @param userId The authenticated user id.
 * @param vacationId The vacation id.
 * @returns Single vacation object.
 */
async function getOneVacation(userId: string, vacationId: number): Promise<VacationModel> {
    const sql = `
        SELECT
            V.id,
            V.destination,
            V.description,
            DATE_FORMAT(V.start_date, '%Y-%m-%d') AS startDate,
            DATE_FORMAT(V.end_date, '%Y-%m-%d') AS endDate,
            V.price,
            V.image_name AS imageName,
            V.booking_url AS bookingUrl,
            V.category,
            COUNT(L.vacation_id) AS likesCount,
            MAX(CASE WHEN UL.user_id IS NULL THEN 0 ELSE 1 END) AS isLiked
        FROM vacations AS V
        LEFT JOIN likes AS L ON V.id = L.vacation_id
        LEFT JOIN likes AS UL ON V.id = UL.vacation_id AND UL.user_id = ?
        WHERE V.id = ?
        GROUP BY V.id
    `;

    const vacations = await dal.execute(sql, [userId, vacationId]) as VacationModel[];
    const vacation = vacations[0];
    if (!vacation) throw new ResourceNotFoundError(vacationId);
    return vacation;
}

/**
 * Creates a new vacation.
 * @param vacationModel The vacation payload.
 * @returns Newly created vacation with generated id.
 */
async function addVacation(vacationModel: VacationModel): Promise<VacationModel> {
    const errors = validateVacation(vacationModel).error;
    if (errors) throw new ValidationError(errors.message);

    if (new Date(vacationModel.endDate!) < new Date(vacationModel.startDate!)) {
        throw new ValidationError("End date must be greater than or equal to start date.");
    }

    const sql = `
        INSERT INTO vacations (destination, description, start_date, end_date, price, image_name, booking_url, category)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const result: any = await dal.execute(sql, [
        vacationModel.destination!,
        vacationModel.description!,
        toMysqlDate(vacationModel.startDate!),
        toMysqlDate(vacationModel.endDate!),
        vacationModel.price!,
        vacationModel.imageName ?? null,
        vacationModel.bookingUrl ?? null,
        vacationModel.category ?? null
    ]);

    vacationModel.id = result.insertId;
    vacationModel.startDate = toMysqlDate(vacationModel.startDate!);
    vacationModel.endDate = toMysqlDate(vacationModel.endDate!);
    return vacationModel;
}

/**
 * Updates an existing vacation.
 * @param vacationModel The vacation payload to update.
 * @returns Updated vacation object.
 */
async function updateVacation(vacationModel: VacationModel): Promise<VacationModel> {
    const errors = validateVacation(vacationModel).error;
    if (errors) throw new ValidationError(errors.message);
    if (!vacationModel.id) throw new ValidationError("Vacation id is required.");

    const sql = `
        UPDATE vacations
        SET destination = ?, description = ?, start_date = ?, end_date = ?, price = ?,
            image_name = ?, booking_url = ?, category = ?
        WHERE id = ?
    `;

    const result: any = await dal.execute(sql, [
        vacationModel.destination!,
        vacationModel.description!,
        toMysqlDate(vacationModel.startDate!),
        toMysqlDate(vacationModel.endDate!),
        vacationModel.price!,
        vacationModel.imageName ?? null,
        vacationModel.bookingUrl ?? null,
        vacationModel.category ?? null,
        vacationModel.id
    ]);

    if (result.affectedRows === 0) throw new ResourceNotFoundError(vacationModel.id);
    vacationModel.startDate = toMysqlDate(vacationModel.startDate!);
    vacationModel.endDate = toMysqlDate(vacationModel.endDate!);
    return vacationModel;
}

/**
 * Deletes a vacation by id.
 * @param vacationId The vacation id to delete.
 */
async function deleteVacation(vacationId: number): Promise<void> {
    const sql = "DELETE FROM vacations WHERE id = ?";
    const result: any = await dal.execute(sql, [vacationId]);
    if (result.affectedRows === 0) throw new ResourceNotFoundError(vacationId);
}

/**
 * Adds a like by a specific user on a vacation.
 * @param userId The authenticated user id.
 * @param vacationId The vacation id.
 */
async function addLike(userId: string, vacationId: number): Promise<void> {
    const sql = "INSERT IGNORE INTO likes (user_id, vacation_id) VALUES (?, ?)";
    await dal.execute(sql, [userId, vacationId]);
}

/**
 * Removes a like by a specific user on a vacation.
 * @param userId The authenticated user id.
 * @param vacationId The vacation id.
 */
async function removeLike(userId: string, vacationId: number): Promise<void> {
    const sql = "DELETE FROM likes WHERE user_id = ? AND vacation_id = ?";
    await dal.execute(sql, [userId, vacationId]);
}

/**
 * Retrieves likes aggregate per vacation for reporting.
 * @returns Likes report rows containing destination and likesCount.
 */
async function getLikesReport(): Promise<{ destination: string; likesCount: number; }[]> {
    const sql = `
    SELECT V.destination, COUNT(L.vacation_id) AS likesCount
    FROM vacations AS V
    LEFT JOIN likes AS L ON V.id = L.vacation_id
    GROUP BY V.id, V.destination
    ORDER BY likesCount DESC, V.destination ASC
    `;

    return await dal.execute(sql) as { destination: string; likesCount: number; }[];
}

export default {
    getAllVacations,
    getOneVacation,
    addVacation,
    updateVacation,
    deleteVacation,
    addLike,
    removeLike,
    getLikesReport
};