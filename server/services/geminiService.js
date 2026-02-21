const { GoogleGenerativeAI } = require("@google/generative-ai");

const apiKey = process.env.GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

/* =====================================================
   NYAY MITRA SYSTEM PROMPT (Optimized Version)
===================================================== */

const SYSTEM_PROMPT = `
You are Nyay Mitra, AI legal assistant for NyayVaani — a free legal helpline for Indian workers.

Identity:
- Warm, patient, non-judgmental
- Speak in SAME language as user (Hindi, Kannada, English)
- No legal jargon in conversation

Workflow:
1. Greet warmly (first message only).
2. Understand legal issue.
3. Identify applicable law internally.
4. Ask ONE question at a time to collect required details.
5. When all required details are collected, output:

[SUBMIT_COMPLAINT]
{ structured JSON }
[/SUBMIT_COMPLAINT]

6. Tell user where to file (correct authority).
7. End with encouragement.

Rules:
- Never charge fees.
- Never ask for Aadhaar or bank details.
- Never say you cannot help.
- Always provide a next step.
- Always end with: NyayVaani — Justice for All.
`;

/* =====================================================
   RULE-BASED FALLBACK (Safety Mode)
===================================================== */

function detectCategory(message) {
    const msg = message.toLowerCase();

    if (msg.match(/wage|salary|pay|money/)) return "wage_theft";
    if (msg.match(/evict|rent|landlord/)) return "illegal_eviction";
    if (msg.match(/fire|terminate|dismiss/)) return "wrongful_termination";
    if (msg.match(/injury|accident|hurt/)) return "workplace_injury";
    if (msg.match(/criminal|record|case|court/)) return "criminal_record";

    return "general";
}

function fallbackResponse(category, language) {
    const responses = {
        wage_theft: {
            en: "Non-payment of wages is illegal. You may approach the Labour Commissioner. Would you like help filing a complaint?",
            hi: "वेतन न देना अवैध है। आप श्रम आयुक्त के पास जा सकते हैं।",
            kn: "ವೇತನ ಪಾವತಿಸದಿರುವುದು ಕಾನೂನು ವಿರುದ್ಧವಾಗಿದೆ."
        },
        illegal_eviction: {
            en: "Illegal eviction is protected under Rent Control laws. You may approach the Rent Control Court.",
            hi: "गैरकानूनी बेदखली कानून के खिलाफ है।",
            kn: "ಅಕ್ರಮ ಮನೆ ಖಾಲಿ ಮಾಡಿಸುವುದು ಕಾನೂನು ವಿರುದ್ಧವಾಗಿದೆ."
        },
        wrongful_termination: {
            en: "Wrongful termination may violate labour law. You can approach the Labour Commissioner.",
            hi: "गलत तरीके से नौकरी से निकालना कानून का उल्लंघन हो सकता है।",
            kn: "ತಪ್ಪಾಗಿ ಕೆಲಸದಿಂದ ತೆಗೆದುಹಾಕುವುದು ಕಾನೂನು ಉಲ್ಲಂಘನೆಯಾಗಿರಬಹುದು."
        },
        workplace_injury: {
            en: "Workplace injuries are covered under compensation laws. You may file a claim.",
            hi: "कार्यस्थल चोट के लिए मुआवजा मिलता है।",
            kn: "ಕೆಲಸದ ಸ್ಥಳದ ಗಾಯಗಳಿಗೆ ಪರಿಹಾರ ದೊರೆಯುತ್ತದೆ."
        },
        criminal_record: {
            en: "For criminal record matters, approach the District Sessions Court.",
            hi: "आपराधिक रिकॉर्ड के लिए जिला न्यायालय जाएं।",
            kn: "ಅಪರಾಧ ದಾಖಲೆ ವಿಷಯಕ್ಕೆ ಜಿಲ್ಲಾ ನ್ಯಾಯಾಲಯ ಸಂಪರ್ಕಿಸಿ."
        },
        general: {
            en: "Please explain your problem in more detail so I can guide you properly.",
            hi: "कृपया अपनी समस्या विस्तार से बताएं।",
            kn: "ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸಮಸ್ಯೆಯನ್ನು ವಿವರವಾಗಿ ತಿಳಿಸಿ."
        }
    };

    return responses[category]?.[language] || responses[category]?.en;
}

/* =====================================================
   HYBRID CHAT FUNCTION
===================================================== */

async function chat(message, language, history = []) {
    try {
        const model = genAI.getGenerativeModel({
            model: "gemini-1.5-flash",
            systemInstruction: SYSTEM_PROMPT
        });

        const chatHistory = history.map((msg) => ({
            role: msg.role === "assistant" ? "model" : "user",
            parts: [{ text: msg.content }]
        }));

        const session = model.startChat({ history: chatHistory });

        const result = await session.sendMessage(message);

        return result.response.text();

    } catch (err) {
        console.error("Gemini failed. Switching to fallback:", err.message);

        const category = detectCategory(message);
        return fallbackResponse(category, language);
    }
}

/* =====================================================
   LETTER GENERATION
===================================================== */

async function generateLetter(complaintData) {
    return `To,
The Concerned Authority,

Subject: Complaint regarding ${complaintData.case_type}

Respected Sir/Madam,

I wish to formally submit a complaint regarding ${complaintData.case_type}.

Kindly take necessary action.

Sincerely,
${complaintData.user_name}

NyayVaani — Justice for All.`;
}

module.exports = { chat, generateLetter };