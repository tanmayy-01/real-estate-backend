const { getAllPropertiesRepository } = require("../repositories");

const getAllPropertiesService = async () => {
  return await getAllPropertiesRepository();
};

module.exports = {
  getAllPropertiesService,
};  