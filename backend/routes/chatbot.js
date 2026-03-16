const express = require('express');
const { getChatResponse } = require('../controllers/chatbot');
const router = express.Router();

router.post('/', getChatResponse);

module.exports = router;
