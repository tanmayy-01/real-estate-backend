const { STATUS_CODES } = require("../constants");
const { sequelize } = require("../models");
const {
  createFacilityCompanyRepository,
  getAllFacilityCompaniesRepository,
  getFacilityCompanyByIdRepository,
  updateFacilityCompanyRepository,
  deleteFacilityCompanyRepository,
  createFacilityCompanyDocRepository,
  deleteFacilityCompanyDocsByCompanyIdRepository,
  bulkCreateFacilityCompanyPropertiesRepository,
  deleteFacilityCompanyPropertiesByCompanyIdRepository,
} = require("../repositories");
const { AppError } = require("../utils");

const COMPANY_INCLUDE = [
  "documents",
  {
    association: "properties",
    include: [{ association: "property", include: ["media"] }],
  },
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

const buildPropertyAssignments = (companyId, propertyIds, startDate, endDate) =>
  propertyIds.map((property_id) => ({
    facility_company_id: companyId,
    property_id,
    contract_start_date: startDate,
    contract_end_date: endDate || null,
  }));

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
        buildPropertyAssignments(company.id, property_ids, contract_start_date, contract_end_date),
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

const updateFacilityCompanyService = async (id, developerId, data) => {
  const companyId = await getOwnedFacilityCompany(id, developerId);
  const {
    property_ids,
    contract_start_date,
    contract_end_date,
    document_type,
    file_url,
    ...companyData
  } = data;

  if (property_ids && property_ids.length > 0 && !contract_start_date) {
    throw new AppError(
      "Contract start date is required when assigning properties",
      STATUS_CODES.BAD_REQUEST
    );
  }

  return await sequelize.transaction(async (transaction) => {
    if (Object.keys(companyData).length > 0) {
      await updateFacilityCompanyRepository(companyId, companyData, { transaction });
    }

    if (property_ids !== undefined) {
      await deleteFacilityCompanyPropertiesByCompanyIdRepository(companyId, { transaction });
      if (property_ids.length > 0) {
        await bulkCreateFacilityCompanyPropertiesRepository(
          buildPropertyAssignments(companyId, property_ids, contract_start_date, contract_end_date),
          { transaction }
        );
      }
    }

    if (document_type && file_url) {
      await deleteFacilityCompanyDocsByCompanyIdRepository(companyId, { transaction });
      await createFacilityCompanyDocRepository(
        {
          facility_company_id: companyId,
          document_type,
          file_url,
        },
        { transaction }
      );
    }

    return await getFacilityCompanyByIdRepository(companyId, {
      include: COMPANY_INCLUDE,
      transaction,
    });
  });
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