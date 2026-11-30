const { STATUS_CODES } = require("../constants")

const info = (req,res) => {
    return res.status(STATUS_CODES.OK).json({
        success: true,
        message: 'API is live',
        error: [],
        data: []
    })
}

module.exports = {
    info
}