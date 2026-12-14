const { STATUS_CODES } = require("../constants");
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
const { AppError } = require("../utils");

const COMPANY_INCLUDE = [
  "documents",
  { association: "properties", include: ["property"] },
];

const getOwnedFacilityCompany = async (id, developerId) => {
  const company = await getFacilityCompanyByIdRepository(id);
  if (!company) {
    throw new AppError("Facility company not found", STATUS_CODES.NOT_FOUND);
  }
  if (company.developer_id !== developerId) {
    throw new AppError(
      "You are not authorized to access this facility company",
      STATUS_CODES.FORBIDDEN
    );
  }
  return company.id;
};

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
      include: COMPANY_INCLUDE,
      transaction,
    });
  });
};

const getAllFacilityCompaniesService = async (developerId) => {
  return await getAllFacilityCompaniesRepository({
    where: { developer_id: developerId },
    include: COMPANY_INCLUDE,
    order: [["createdAt", "DESC"]],
  });
};

const getFacilityCompanyByIdService = async (id, developerId) => {
  if (developerId !== undefined) {
    await getOwnedFacilityCompany(id, developerId);
  }
  return await getFacilityCompanyByIdRepository(id, {
    include: COMPANY_INCLUDE,
  });
};

const updateFacilityCompanyService = async (id, data) => {
  const updatedCompany = await updateFacilityCompanyRepository(id, data);
  return updatedCompany;
};

const deleteFacilityCompanyService = async (id, developerId) => {
  const companyId = await getOwnedFacilityCompany(id, developerId);
  await deleteFacilityCompanyRepository(companyId);
  return { id: companyId };
};

module.exports = {
    createFacilityCompanyService,
    getAllFacilityCompaniesService,
    getFacilityCompanyByIdService,
    updateFacilityCompanyService,
    deleteFacilityCompanyService
};