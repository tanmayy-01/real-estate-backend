const { sequelize } = require("../models");
const {
  createFacilityCompanyRepository,
  getAllFacilityCompaniesRepository,
  getFacilityCompanyByIdRepository,
  updateFacilityCompanyRepository,
  deleteFacilityCompanyRepository,
  createFacilityCompanyDocRepository,
  bulkCreateFacilityCompanyPropertiesRepository,
} = require("../repositories");

const createFacilityCompanyService = async (developerId, data) => {
  const {
    property_ids = [],
    contract_start_date,
    contract_end_date,
    document_type,
    file_url,
    ...companyData
  } = data;

  return await sequelize.transaction(async (transaction) => {
    const company = await createFacilityCompanyRepository(
      {
        ...companyData,
        developer_id: developerId,
      },
      { transaction }
    );

    if (property_ids.length > 0) {
      await bulkCreateFacilityCompanyPropertiesRepository(
        property_ids.map((property_id) => ({
          facility_company_id: company.id,
          property_id,
          contract_start_date,
          contract_end_date: contract_end_date || null,
        })),
        { transaction }
      );
    }

    if (document_type && file_url) {
      await createFacilityCompanyDocRepository(
        {
          facility_company_id: company.id,
          document_type,
          file_url,
        },
        { transaction }
      );
    }

    return await getFacilityCompanyByIdRepository(company.id, {
      include: ["documents", "properties"],
      transaction,
    });
  });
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