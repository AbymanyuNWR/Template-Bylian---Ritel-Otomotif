const OpenAI = require('openai');
const asyncHandler = require('../middleware/async');
const ErrorResponse = require('../utils/errorResponse');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

// @desc    Get AI Chat response
// @route   POST /api/v1/chatbot
// @access  Public
exports.getChatResponse = asyncHandler(async (req, res, next) => {
    const { message, history } = req.body;

    if (!message) {
        return next(new ErrorResponse('Silakan masukkan pesan', 400));
    }

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                { role: "system", content: "Anda adalah asisten virtual premium untuk ByLian Rental Otomotif. Bantu user mencari mobil, memberikan saran cuaca, dan menjelaskan sistem loyalty. Berikan jawaban yang sopan dan profesional." },
                ...(history || []),
                { role: "user", content: message }
            ],
            temperature: 0.7,
            max_tokens: 500
        });

        res.status(200).json({
            success: true,
            data: response.choices[0].message.content
        });
    } catch (error) {
        console.error('OpenAI Error:', error.message);
        res.status(200).json({
            success: true,
            data: "Maaf, asisten kami sedang beristirahat sejenak. Silakan hubungi Customer Service kami di WhatsApp."
        });
    }
});
