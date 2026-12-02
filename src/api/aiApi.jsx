import axiosClient from './axiosClient';

export const fetchAiRecommendations = async (payload) => {
    const response = await axiosClient.post('/api/v1/ai/recommend', payload);
    return response?.data ?? response;
};