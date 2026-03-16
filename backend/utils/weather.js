const axios = require('axios');

/**
 * Get weather data for a city
 * @param {string} city - Name of the city
 * @returns {Promise<Object>} - Weather data
 */
const getWeather = async (city) => {
    try {
        const apiKey = process.env.OPENWEATHERMAP_API_KEY;
        if (!apiKey) {
            console.warn('Weather API Key missing. Returning placeholder.');
            return { temp: 30, condition: 'Sunny', suggestion: 'Mobil dengan AC dingin sangat disarankan.' };
        }

        const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city},id&appid=${apiKey}&units=metric`);
        
        const temp = response.data.main.temp;
        const condition = response.data.weather[0].main;
        let suggestion = 'Pilih mobil yang sesuai dengan kebutuhan Anda.';

        if (condition === 'Rain' || condition === 'Drizzle') {
            suggestion = 'Cuaca hujan terdeteksi. SUV dengan ground clearance tinggi sangat disarankan untuk kenyamanan Anda.';
        } else if (temp > 32) {
            suggestion = 'Cuaca panas terik. Pastikan memilih mobil dengan sistem AC yang optimal.';
        }

        return {
            temp,
            condition,
            suggestion
        };
    } catch (error) {
        console.error('Weather API Error:', error.message);
        return { temp: 28, condition: 'Unknown', suggestion: 'Nikmati perjalanan Anda dengan armada kami.' };
    }
};

module.exports = getWeather;
