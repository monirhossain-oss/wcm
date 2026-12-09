import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;
const API_URL = `${API_BASE_URL}/api/boost-terms`;

const boostTermsService = {
    // English (admin)
    getBoostTerms: () => axios.get(`${API_URL}/admin`, { withCredentials: true }),
    updateBoostTerms: (data) => axios.put(`${API_URL}/admin`, data, { withCredentials: true }),
    resetBoostTerms: () => axios.delete(`${API_URL}/admin/reset`, { withCredentials: true }),

    // French (admin)
    getFrenchTranslation: () => axios.get(`${API_URL}/translation/fr`, { withCredentials: true }),
    updateFrenchTranslation: (data) => axios.put(`${API_URL}/translation/fr`, data, { withCredentials: true }),
};

export default boostTermsService;