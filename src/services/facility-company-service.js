const { createFacilityCompanyRepository,
    getAllFacilityCompaniesRepository,
    getFacilityCompanyByIdRepository,
    updateFacilityCompanyRepository,
    deleteFacilityCompanyRepository
 } = require('../repositories');

const createFacilityCompanyService = async (developerId, data) => {
    const companyData = await createFacilityCompanyRepository({ ...data, developer_id: developerId });
    return companyData;
};

const getAllFacilityCompaniesService = async (developerId) => {
    const companies = await getAllFacilityCompaniesRepository({ where: { developer_id: developerId } });
    return companies;
}

const getFacilityCompanyByIdService = async (id) => {
    const company = await getFacilityCompanyByIdRepository(id);
    return company;
};

const updateFacilityCompanyService = async (id, data) => {
    const updatedCompany = await updateFacilityCompanyRepository(id, data);
    return updatedCompany;
}

const deleteFacilityCompanyService = async (id, developerId) => {
    const deletedCompany = await deleteFacilityCompanyRepository({ where: { id, developer_id: developerId } });
    return deletedCompany;
}

module.exports = {
    createFacilityCompanyService,
    getAllFacilityCompaniesService,
    getFacilityCompanyByIdService,
    updateFacilityCompanyService,
    deleteFacilityCompanyService
};