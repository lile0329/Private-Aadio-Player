require('dotenv').config();
const axios = require('axios');
const createOption = require('../util/option.js');

/**
 * AI聊天接口 - 支持自动播放歌曲
 * 当用户请求推荐或播放歌曲时，自动搜索并获取播放链接
 */
module.exports = async (query, request) => {
  const { message, history = [] } = query;
  
  if (!message) {
    return {
      status: 400,
      body: {
        code: 400,
        msg: '缺少消息参数',
        data: null
      }
    };
  }

  const aiApiUrl = process.env.AI_API_URL;
  const aiApiKey = process.env.AI_API_KEY;
  const aiRole = process.env.AI_ROLE_DESCRIPTION || '一个可爱的AI助手，擅长推荐音乐';

  let reply = null;
  let aiError = null;
  
  if (!aiApiUrl || !aiApiKey) {
    return {
      status: 500,
      body: {
        code: 500,
        msg: '未配置大模型 API，请检查 AI_API_URL 和 AI_API_KEY',
        data: null
      }
    };
  }

  try {
    const messages = [
      {
        role: 'system',
        content: aiRole
      },
      ...history.map(h => ({
        role: h.role === 'user' ? 'user' : 'assistant',
        content: h.content
      })),
      {
        role: 'user',
        content: message
      }
    ];

    const requestConfig = {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${aiApiKey}`
      },
      timeout: 120000
    };

    const requestBody = {
      model: process.env.AI_MODEL_NAME || 'qwen-turbo',
      messages: messages,
      temperature: 0.7,
      max_tokens: 2048,
      top_p: 0.8
    };

    const fullApiUrl = `${aiApiUrl.replace(/\/$/, '')}/chat/completions`;
    const response = await axios.post(fullApiUrl, requestBody, requestConfig);
    const aiResponse = response.data;
    
    let responseContent = '';
    
    if (aiResponse.output && aiResponse.output.choices && aiResponse.output.choices[0]) {
      const choice = aiResponse.output.choices[0];
      if (choice.message && choice.message.content) {
        responseContent = choice.message.content;
      } else if (choice.content) {
        responseContent = choice.content;
      } else if (typeof choice === 'string') {
        responseContent = choice;
      }
    } else if (aiResponse.choices && aiResponse.choices[0] && aiResponse.choices[0].message) {
      responseContent = aiResponse.choices[0].message.content;
    } else if (aiResponse.content) {
      responseContent = aiResponse.content;
    } else if (aiResponse.result) {
      responseContent = aiResponse.result;
    } else if (aiResponse.message) {
      responseContent = aiResponse.message;
    }

    if (responseContent && typeof responseContent === 'string') {
      reply = responseContent.trim();
    } else {
      aiError = '大模型返回内容为空';
    }
  } catch (error) {
    aiError = error.response && error.response.data
      ? JSON.stringify(error.response.data)
      : error.message;
    console.error('AI调用失败:', aiError);
  }

  if (!reply) {
    return {
      status: 502,
      body: {
        code: 502,
        msg: `大模型调用失败：${aiError || '未知错误'}`,
        data: null
      }
    };
  }

  let songUrl = null;
  let songInfo = null;
  let isPersonalFM = false;
  
  // 检测是否是请求私人电台
  const fmPatterns = [
    /私人电台/,
    /私人FM/,
    /电台/,
    /FM/
  ];
  
  isPersonalFM = fmPatterns.some(pattern => pattern.test(message));
  
  if (isPersonalFM) {
    try {
      // 调用私人电台接口
      const fmResult = await request(
        '/api/v1/radio/get',
        {},
        createOption(query, 'weapi')
      );
      
      if (fmResult.body.data && fmResult.body.data.songs && fmResult.body.data.songs.length > 0) {
        const song = fmResult.body.data.songs[0];
        songInfo = {
          id: song.id,
          name: song.name,
          artists: song.ar.map(a => a.name).join('/'),
          album: song.al.name
        };
        
        // 获取歌曲播放链接
        const urlResult = await request(
          '/api/song/enhance/player/url',
          { ids: JSON.stringify([song.id]), br: 999000 },
          createOption(query)
        );
        
        if (urlResult.body.data && urlResult.body.data[0] && urlResult.body.data[0].url) {
          songUrl = urlResult.body.data[0].url;
        }
        
      } else {
        songInfo = null;
      }
    } catch (fmError) {
      console.error('私人电台获取失败:', fmError.message);
    }
  }
  
  // 检测是否是请求推荐/播放歌曲
  const recommendPatterns = [
    /推荐.*歌/,
    /点.*歌/,
    /播放.*音乐/,
    /想听.*歌/,
    /想听\s*[^\s]+/,
    /来一首/,
    /唱.*歌/,
    /放.*歌/,
    /来.*音乐/,
    /听.*歌/,
    /听.*音乐/,
    /^给我.*歌/
  ];
  
  // 检测是否是请求讲故事/了解歌曲背景
  const storyPatterns = [
    /讲.*故事/,
    /背景/,
    /创作背景/,
    /背后的故事/,
    /含义/,
    /歌词含义/,
    /表达什么/
  ];
  
  const isRecommendRequest = recommendPatterns.some(pattern => pattern.test(message));
  const isStoryRequest = storyPatterns.some(pattern => pattern.test(message));
  
  if (isRecommendRequest && !isPersonalFM && !isStoryRequest) {
    try {
      // 从消息中提取歌曲关键词
      const keyword = extractMusicKeyword(message);
      if (keyword) {
        // 搜索歌曲
        const searchResult = await request(
          '/api/search/get',
          { s: keyword, type: 1, limit: 1 },
          createOption(query)
        );
        
        if (searchResult.body.result && searchResult.body.result.songs && searchResult.body.result.songs.length > 0) {
          const song = searchResult.body.result.songs[0];
          songInfo = {
            id: song.id,
            name: song.name,
            artists: song.artists.map(a => a.name).join('/'),
            album: song.album.name
          };
          
          // 获取歌曲播放链接
          const urlResult = await request(
            '/api/song/enhance/player/url',
            { ids: JSON.stringify([song.id]), br: 999000 },
            createOption(query)
          );
          
          if (urlResult.body.data && urlResult.body.data[0] && urlResult.body.data[0].url) {
            songUrl = urlResult.body.data[0].url;
          }
          
        }
      }
    } catch (searchError) {
      console.error('自动播放搜索失败:', searchError.message);
    }
  }

  return {
    status: 200,
    body: {
      code: 200,
      msg: 'success',
      data: {
        reply: reply,
        songUrl: songUrl,
        songInfo: songInfo,
        history: [...history, { role: 'user', content: message }, { role: 'assistant', content: reply }]
      }
    }
  };
};

/**
 * 从消息中提取音乐关键词
 */
function extractMusicKeyword(message) {
  // 定义常见音乐风格词
  const musicGenres = [
    '流行', '摇滚', '民谣', '电子', '古典', '爵士', 'R&B', '嘻哈', 
    '民谣', '金属', '朋克', '蓝调', '乡村', '雷鬼', '拉丁', '世界音乐',
    '古典音乐', '轻音乐', '纯音乐', '钢琴', '小提琴', '交响乐'
  ];
  
  // 首先尝试匹配风格词
  for (const genre of musicGenres) {
    if (message.includes(genre)) {
      return genre;
    }
  }
  
  // 移除推荐、播放、点歌等动词，提取歌曲名称或风格关键词
  let keyword = message;
  
  // 移除常见的请求动词
  const removePatterns = [
    /^推荐\s*/,
    /^点\s*/,
    /^播放\s*/,
    /^想听\s*/,
    /^来一首\s*/,
    /^给我\s*/,
    /\s*歌\s*$/,
    /\s*歌曲\s*$/,
    /\s*音乐\s*$/,
    /\s*吧\s*$/
  ];
  
  removePatterns.forEach(pattern => {
    keyword = keyword.replace(pattern, '').trim();
  });
  
  // 移除数字量词如"一首"、"两首"等
  keyword = keyword.replace(/^[\u4e00\u4e8c\u4e09\u56db\u4e94\u516d\u4e03\u516b\u4e5d\u5341]+\s*/, '').trim();
  
  // 如果有关键词，返回它
  if (keyword && keyword.length > 1) {
    return keyword;
  }
  
  // 默认返回流行歌曲
  return '流行';
}
