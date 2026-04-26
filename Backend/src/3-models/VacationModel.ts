import Joi from "joi";

class VacationModel {
    public id?: number;
    public destination?: string;
    public description?: string;
    public startDate?: string;
    public endDate?: string;
    public price?: number;
    public imageName?: string;
    public bookingUrl?: string;
    public category?: string;

    public likesCount?: number;
    public isLiked?: number;
    public image?: Express.Multer.File;

    public constructor(vacation: VacationModel) {
        this.id = vacation.id;
        this.destination = vacation.destination;
        this.description = vacation.description;
        this.startDate = vacation.startDate;
        this.endDate = vacation.endDate;
        this.price = vacation.price;
        this.imageName = vacation.imageName;
        this.bookingUrl = vacation.bookingUrl;
        this.category = vacation.category;
        this.likesCount = vacation.likesCount;
        this.isLiked = vacation.isLiked;
        this.image = vacation.image;
    }
}

/**
 * Validates a vacation payload for create/update operations.
 * @param vacation The vacation payload to validate.
 * @returns The validation result object.
 */
export function validateVacation(vacation: VacationModel) {
    const schema = Joi.object({
        id: Joi.number().integer().positive().optional(),
        destination: Joi.string().trim().min(2).max(100).required(),
        description: Joi.string().trim().min(2).max(1000).required(),
        startDate: Joi.string().isoDate().required(),
        endDate: Joi.string().isoDate().required(),
        price: Joi.number().min(0).max(100000).required(),
        imageName: Joi.string().trim().max(255).optional(),
        bookingUrl: Joi.string().trim().uri().allow("").optional(),
        category: Joi.string().trim().max(100).allow("").optional(),
        likesCount: Joi.number().integer().min(0).optional(),
        isLiked: Joi.number().valid(0, 1).optional(),
        image: Joi.any().optional()
    });

    return schema.validate(vacation);
}

export default VacationModel;