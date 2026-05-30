const axios = require('axios');

async function testAIChat() {
  try {
    const startTime = Date.now();
    const response = await axios.post('http://localhost:3000/ai_chat', {
      message: '能给我讲讲《都给你》的故事吗？',
      history: []
    }, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 150000  // 150秒超时
    });
    const endTime = Date.now();
    console.log('Time taken:', (endTime - startTime) / 1000, 'seconds');
    console.log('API Response:', JSON.stringify(response.data, null, 2));
  } catch (error) {
    console.error('Error:', error.message);
    if (error.code) console.error('Error code:', error.code);
    if (error.response) {
      console.error('Response data:', error.response.data);
      console.error('Response status:', error.response.status);
    }
  }
}

testAIChat();