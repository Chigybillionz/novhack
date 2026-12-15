const assert = require('node:assert/strict');
const Module = require('node:module');

async function runEmptyScribeFallbackTest() {
  const originalLoad = Module._load;
  const originalGeminiKey = process.env.GEMINI_API_KEY;
  const originalElevenLabsKey = process.env.ELEVENLABS_API_KEY;
  let submittedParts;
  let scribeTranscript = '';
  let transcriptionCalls = 0;

  class MockGoogleGenerativeAI {
    getGenerativeModel() {
      return {
        generateContent: async (parts) => {
          submittedParts = parts;
          return {
            response: {
              text: () => JSON.stringify({
                transcript: 'Sold goods for 5000 naira',
                type: 'Income',
                amount: 5000,
                description: 'Sold goods',
                category: 'Dry Goods',
              }),
            },
          };
        },
      };
    }
  }

  process.env.GEMINI_API_KEY = 'test-gemini-key';
  process.env.ELEVENLABS_API_KEY = 'test-elevenlabs-key';
  Module._load = function (request, parent, isMain) {
    if (request === '@google/generative-ai') {
      return { GoogleGenerativeAI: MockGoogleGenerativeAI };
    }
    if (request === '../services/WeeklySummaryService') {
      return { getSummary: async () => ({}) };
    }
    if (request === '../services/CoachService') {
      return {
        buildMerchantSnapshot: async () => ({}),
        answerMerchantQuestion: async () => ({}),
      };
    }
    if (request === '../models/Transaction' || request === '../models/WelcomeUser') {
      return {};
    }
    if (request === '../services/ElevenLabsService') {
      return {
        isConfigured: () => true,
        transcribeAudio: async () => {
          transcriptionCalls += 1;
          return { text: scribeTranscript };
        },
      };
    }
    return originalLoad.call(this, request, parent, isMain);
  };

  try {
    const { transcribeVoice, transcribeAndAnalyze } = require('../src/controllers/AIGeminiController');
    const response = {
      statusCode: null,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      },
    };

    await transcribeAndAnalyze({
      body: { audioBase64: 'c2FsZS1hdWRpbw==', mimeType: 'audio/webm' },
    }, response);

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.sttProvider, 'gemini');
    assert.equal(response.body.amount, 5000);
    assert.equal(
      submittedParts[0].inlineData.data,
      'c2FsZS1hdWRpbw==',
      'Gemini should receive the raw audio when ElevenLabs returns no transcript'
    );
    console.log('PASS: empty ElevenLabs transcript falls back to Gemini audio');

    scribeTranscript = 'I sold goods for five thousand naira';
    await transcribeVoice({
      body: { audioBase64: 'c2Vjb25kLWF1ZGlv', mimeType: 'audio/webm' },
    }, response);

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.transcript, scribeTranscript);
    assert.equal(response.body.sttProvider, 'elevenlabs');
    assert.equal(transcriptionCalls, 2);

    await transcribeAndAnalyze({
      body: { transcript: scribeTranscript },
    }, response);

    assert.equal(response.statusCode, 200);
    assert.equal(response.body.transcript, scribeTranscript);
    assert.equal(submittedParts.length, 1);
    assert.match(submittedParts[0].text, /already been transcribed/i);
    assert.match(submittedParts[0].text, new RegExp(scribeTranscript));
    assert.equal(transcriptionCalls, 2, 'analysis should reuse the transcript without transcribing twice');
    console.log('PASS: Gemini analyzes and preserves the ElevenLabs transcript');
  } finally {
    Module._load = originalLoad;
    delete require.cache[require.resolve('../src/controllers/AIGeminiController')];
    if (originalGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalGeminiKey;
    if (originalElevenLabsKey === undefined) delete process.env.ELEVENLABS_API_KEY;
    else process.env.ELEVENLABS_API_KEY = originalElevenLabsKey;
  }
}

runEmptyScribeFallbackTest().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
