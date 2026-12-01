const { STATUS_CODES } = require("../constants");

const signup = async(req,res) => {
    try {
        const { email, phone_number, password } = req.body;
        // Your signup logic here
        res.status(STATUS_CODES.CREATED).json({ message: "Signup successful" });
    } catch (error) {
        res.status(STATUS_CODES.BAD_REQUEST).json({ message: "Signup failed" });
    }
}

module.exports = {
    signup,
};