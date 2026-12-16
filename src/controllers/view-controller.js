const {
    USER_ROLES,
    PROPERTY_TYPES,
    PROPERTY_LISTING_PURPOSES,
    PROPERTY_LISTING_CATEGORIES,
    PROPERTY_STATUS,
    CITY,
    STATE,
    COUNTRY,
    AMENITIES,
    FACILITY_COMPANIES_STATUS,
    FACILITY_COMPANIES_DOCUMENT_TYPES,
} = require('../constants');
const {
    AuthService,
    DeveloperService,
    getPropertyCountService,
    getAllPropertiesService,
    getPropertyByIdService,
    getAllStaffService,
    getAllFacilityCompaniesService,
    getFacilityCompanyByIdService,
} = require('../services');

const authService = new AuthService();
const developerService = new DeveloperService();

const ONBOARDING_ROUTES = {
    professional_info: '/professional-info',
    document_upload: '/document-upload',
    completed: '/',
};

const isDeveloper = (user) => {
    const roles = Array.isArray(user?.roles)
        ? user.roles
        : user?.role
            ? [user.role]
            : [];
    return roles.includes(USER_ROLES.DEVELOPER);
};

const redirectToDeveloperStep = async (req, res, expectedStep = 'completed') => {
    if (!isDeveloper(req.user)) {
        if (expectedStep !== 'completed') {
            res.redirect('/');
            return true;
        }
        return false;
    }

    const { next_step } = await developerService.getOnboardingStatus(req.user.id);
    if (next_step !== expectedStep) {
        res.redirect(ONBOARDING_ROUTES[next_step] || '/');
        return true;
    }
    return false;
};

const renderHome = async (req, res, next) => {
    try {
        if (await redirectToDeveloperStep(req, res)) return;

        const user = {
            name: req.user?.full_name || req.user?.email || 'User',
            email: req.user?.email || '',
            role: req.user?.role || '',
        };
        const developerId = isDeveloper(req.user) ? req.user.id : null;
        const totalProperties = await getPropertyCountService(developerId);
        return res.render('dashboard', {
            layout: 'layouts/app',
            pageTitle: 'Real Estate - Dashboard',
            activePage: 'dashboard',
            user,
            totalProperties,
        });
    } catch (error) {
        next(error);
    }
};

const renderLogin = (req, res) => {
    return res.render('login', { error: null });
};

const renderSignup = (req, res) => {
    return res.render('signup', { error: null });
};

const renderForgotPassword = (req, res) => {
    return res.render('forgot-password', { error: null });
};

const renderVerifyOtp = (req, res) => {
    const email = req.query.email || '';
    const purpose = req.query.purpose === 'password_reset'
        ? 'password_reset'
        : 'email_verification';
    const backUrl = purpose === 'password_reset' ? '/forgot-password' : '/signup';

    return res.render('verify-otp', {
        email,
        purpose,
        backUrl,
        error: null,
    });
};

const renderResetPassword = (req, res) => {
    return res.render('reset-password', { error: null });
};

const renderProfessionalInfo = async (req, res, next) => {
    try {
        if (await redirectToDeveloperStep(req, res, 'professional_info')) return;
        return res.render('professional-info', { error: null });
    } catch (error) {
        next(error);
    }
};

const renderDocumentUpload = async (req, res, next) => {
    try {
        if (await redirectToDeveloperStep(req, res, 'document_upload')) return;
        return res.render('document-upload', { error: null });
    } catch (error) {
        next(error);
    }
};

const renderProperties = async (req, res, next) => {
    try {
        if (await redirectToDeveloperStep(req, res)) return;
        const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
        const developerId = isDeveloper(req.user) ? req.user.id : null;
        const properties = await getAllPropertiesService(developerId, search);
        return res.render('properties', {
            layout: 'layouts/app',
            pageTitle: 'Real Estate - My Properties',
            activePage: 'properties',
            user: req.user,
            properties,
            search,
        });
    } catch (error) {
        next(error);
    }
};

const renderPropertyDetail = async (req, res, next) => {
    try {
        if (await redirectToDeveloperStep(req, res)) return;
        const property = await getPropertyByIdService(req.params.id);
        if (isDeveloper(req.user) && property.developer_id !== req.user.id) {
            return res.redirect('/properties');
        }
        return res.render('property-detail', {
            layout: 'layouts/app',
            pageTitle: `${property.property_name} - Detail`,
            activePage: 'properties',
            user: req.user,
            property,
        });
    } catch (error) {
        if (error?.statusCode === 400 || error?.statusCode === 404) {
            return res.redirect('/properties');
        }
        next(error);
    }
};

const getPropertyFormOptions = () => ({
    propertyTypes: Object.values(PROPERTY_TYPES),
    listingPurposes: Object.values(PROPERTY_LISTING_PURPOSES),
    listingCategories: Object.values(PROPERTY_LISTING_CATEGORIES),
    propertyStatuses: Object.values(PROPERTY_STATUS),
    cities: Object.values(CITY),
    states: Object.values(STATE),
    countries: Object.values(COUNTRY),
    amenities: Object.values(AMENITIES),
});

const renderAddProperty = async (req, res, next) => {
    try {
        if (!isDeveloper(req.user)) {
            return res.redirect('/');
        }
        if (await redirectToDeveloperStep(req, res)) return;

        return res.render('add-property', {
            layout: 'layouts/app',
            pageTitle: 'Real Estate - Add Property',
            activePage: 'properties',
            user: req.user,
            property: null,
            options: getPropertyFormOptions(),
        });
    } catch (error) {
        next(error);
    }
};

const renderEditProperty = async (req, res, next) => {
    try {
        if (!isDeveloper(req.user)) {
            return res.redirect('/');
        }
        if (await redirectToDeveloperStep(req, res)) return;

        const property = await getPropertyByIdService(req.params.id);
        if (property.developer_id !== req.user.id) {
            return res.redirect('/properties');
        }

        return res.render('add-property', {
            layout: 'layouts/app',
            pageTitle: `Edit ${property.property_name}`,
            activePage: 'properties',
            user: req.user,
            property: property.toJSON ? property.toJSON() : property,
            options: getPropertyFormOptions(),
        });
    } catch (error) {
        if (error?.statusCode === 400 || error?.statusCode === 404) {
            return res.redirect('/properties');
        }
        next(error);
    }
};

const renderStaff = async (req, res, next) => {
    try {
        if (!isDeveloper(req.user)) {
            return res.redirect('/');
        }
        if (await redirectToDeveloperStep(req, res)) return;

        const [staffList, properties] = await Promise.all([
            getAllStaffService(req.user.id),
            getAllPropertiesService(req.user.id),
        ]);
        return res.render('staff', {
            layout: 'layouts/app',
            pageTitle: 'Real Estate - Staff Management',
            activePage: 'staff',
            user: req.user,
            staffList,
            properties,
            staffRoles: Object.values(USER_ROLES),
        });
    } catch (error) {
        next(error);
    }
};

const renderFacilityCompanies = async (req, res, next) => {
    try {
        if (!isDeveloper(req.user)) {
            return res.redirect('/');
        }
        if (await redirectToDeveloperStep(req, res)) return;

        const companies = await getAllFacilityCompaniesService(req.user.id);
        return res.render('facility', {
            layout: 'layouts/app',
            pageTitle: 'Real Estate - Facility Management',
            activePage: 'facility',
            user: req.user,
            companies,
            statuses: Object.values(FACILITY_COMPANIES_STATUS),
        });
    } catch (error) {
        next(error);
    }
};

const renderAddFacilityCompany = async (req, res, next) => {
    try {
        if (!isDeveloper(req.user)) {
            return res.redirect('/');
        }
        if (await redirectToDeveloperStep(req, res)) return;

        const properties = await getAllPropertiesService(req.user.id);
        return res.render('add-facility-company', {
            layout: 'layouts/app',
            pageTitle: 'Real Estate - Add Facility Company',
            activePage: 'facility',
            user: req.user,
            company: null,
            properties,
            documentTypes: Object.values(FACILITY_COMPANIES_DOCUMENT_TYPES),
        });
    } catch (error) {
        next(error);
    }
};

const renderEditFacilityCompany = async (req, res, next) => {
    try {
        if (!isDeveloper(req.user)) {
            return res.redirect('/');
        }
        if (await redirectToDeveloperStep(req, res)) return;

        const [company, properties] = await Promise.all([
            getFacilityCompanyByIdService(req.params.id, req.user.id),
            getAllPropertiesService(req.user.id),
        ]);

        return res.render('add-facility-company', {
            layout: 'layouts/app',
            pageTitle: `Edit ${company.company_name}`,
            activePage: 'facility',
            user: req.user,
            company: company.toJSON ? company.toJSON() : company,
            properties,
            documentTypes: Object.values(FACILITY_COMPANIES_DOCUMENT_TYPES),
        });
    } catch (error) {
        if ([400, 403, 404].includes(error?.statusCode)) {
            return res.redirect('/facility');
        }
        next(error);
    }
};

const renderAccount = async (req, res, next) => {
    try {
        if (await redirectToDeveloperStep(req, res)) return;

        const profile = await authService.getProfile(req.user.id);
        return res.render('account', {
            layout: 'layouts/app',
            pageTitle: 'Real Estate - Account',
            activePage: 'account',
            user: profile,
            developerProfile: profile.developerProfile || null,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    renderHome,
    renderLogin,
    renderSignup,
    renderForgotPassword,
    renderVerifyOtp,
    renderResetPassword,
    renderProfessionalInfo,
    renderDocumentUpload,
    renderProperties,
    renderPropertyDetail,
    renderAddProperty,
    renderEditProperty,
    renderStaff,
    renderFacilityCompanies,
    renderAddFacilityCompany,
    renderEditFacilityCompany,
    renderAccount,
};
