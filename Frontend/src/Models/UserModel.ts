export class UserModel {
    public id?: string;
    public firstName?: string;
    public lastName?: string;
    public email?: string;
    public password?: string;
    public role?: "user" | "admin";
}
