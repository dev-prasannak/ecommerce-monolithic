import User from "./user.model.js";

class UserRepository {
    async findByEmail(email, options = {}) {
        const query = User.findOne({ email });

        if (options.includePassword) {
            query.select("+password");
        }

        return await query.lean();
    }

    async findById(userId) {
        return await User.findById(userId).lean();
    }

    async createUser(userData) {
        return await User.create(userData);
    }
}

export default new UserRepository();

