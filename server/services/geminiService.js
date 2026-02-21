const apiKey = process.env.GEMINI_API_KEY; // kept for future
// We are now running in intelligent fallback mode (no external quota dependency)

/* -----------------------------
   SMART LEGAL CLASSIFIER ENGINE
------------------------------ */

function detectCategory(message) {
    const msg = message.toLowerCase();

    if (msg.match(/wage|salary|pay|money/)) return "wage theft";
    if (msg.match(/harass|abuse|threat|intimidate/)) return "workplace harassment";
    if (msg.match(/fire|terminate|remove job|dismiss/)) return "wrongful termination";
    if (msg.match(/unsafe|danger|accident|injury/)) return "unsafe conditions";

    return "other";
}

function generateLegalResponse(category, language) {
    const responses = {
        "wage theft": {
            en: `Non-payment of wages is unlawful under the Code on Wages, 2019.

You may:
1. File a complaint before the Labour Officer.
2. Submit proof of employment and unpaid wages.
3. Seek recovery through Labour Court.

Would you like me to prepare a formal complaint letter?`,

            hi: `वेतन का भुगतान न करना Code on Wages, 2019 के तहत अवैध है।

आप श्रम अधिकारी के पास शिकायत दर्ज कर सकते हैं।

क्या मैं औपचारिक शिकायत पत्र तैयार करूँ?`,

            kn: `ವೇತನ ಪಾವತಿಸದಿರುವುದು Code on Wages, 2019 ಅಡಿಯಲ್ಲಿ ಕಾನೂನು ವಿರುದ್ಧವಾಗಿದೆ.

ನೀವು ಕಾರ್ಮಿಕ ಅಧಿಕಾರಿಗೆ ದೂರು ನೀಡಬಹುದು.

ನಾನು ದೂರು ಪತ್ರ ತಯಾರಿಸಬೇಕೇ?`
        },

        "workplace harassment": {
            en: `Workplace harassment is punishable under BNS 2023.

You may:
1. File complaint with Labour Department.
2. Report to police if criminal.
3. Collect witness proof.

Would you like structured complaint assistance?`,

            hi: `कार्यस्थल उत्पीड़न कानून के तहत दंडनीय है।`,
            kn: `ಕಾರ್ಯಸ್ಥಳ ಹಲ್ಲೆ ಕಾನೂನುಬದ್ಧವಾಗಿ ಶಿಕ್ಷಾರ್ಹವಾಗಿದೆ.`
        },

        "wrongful termination": {
            en: `Wrongful termination may violate Industrial Relations Code 2020.

You may:
1. Demand written termination reason.
2. File industrial dispute.
3. Approach Labour Court.`,

            hi: `गलत तरीके से नौकरी से निकालना कानून का उल्लंघन हो सकता है।`,
            kn: `ತಪ್ಪಾಗಿ ಕೆಲಸದಿಂದ ತೆಗೆದುಹಾಕುವುದು ಕಾನೂನು ಉಲ್ಲಂಘನೆಯಾಗಿರಬಹುದು.`
        },

        "unsafe conditions": {
            en: `Unsafe workplace conditions violate Occupational Safety Code 2020.

You may:
1. Report to Factory Inspector.
2. Inform Labour Officer.
3. Seek emergency help if life-threatening.`,

            hi: `असुरक्षित कार्य परिस्थितियाँ कानून का उल्लंघन हैं।`,
            kn: `ಅಸುರಕ್ಷಿತ ಕೆಲಸದ ಪರಿಸ್ಥಿತಿ ಕಾನೂನು ಉಲ್ಲಂಘನೆ ಆಗಿದೆ.`
        },

        "other": {
            en: `Please explain your workplace issue in more detail.`,
            hi: `कृपया अपनी समस्या विस्तार से बताएं।`,
            kn: `ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸಮಸ್ಯೆಯನ್ನು ವಿವರವಾಗಿ ತಿಳಿಸಿ.`
        }
    };

    return responses[category][language] || responses[category]["en"];
}

function shouldGenerateComplaint(message) {
    return message.toLowerCase().match(/complaint|file case|legal action|report|letter/);
}

function generateComplaintData(category, message) {
    return `
[COMPLAINT_DATA]
{
  "category": "${category}",
  "complainant_name": "Not provided",
  "employer_name": "Not provided",
  "incident_date": "Not provided",
  "location": "Not provided",
  "summary": "${message}",
  "applicable_sections": [
    ${category === "wage theft"
            ? `"Code on Wages, 2019"`
            : category === "workplace harassment"
                ? `"BNS 2023 - Criminal Intimidation"`
                : category === "wrongful termination"
                    ? `"Industrial Relations Code 2020"`
                    : category === "unsafe conditions"
                        ? `"Occupational Safety Code 2020"`
                        : `"Relevant Labour Provisions"`
        }
  ]
}
[/COMPLAINT_DATA]
`;
}

/* -----------------------------
   MAIN CHAT FUNCTION
------------------------------ */

async function chat(message, language, history = []) {
    const category = detectCategory(message);
    const baseResponse = generateLegalResponse(category, language);

    let finalResponse = baseResponse;

    if (shouldGenerateComplaint(message)) {
        finalResponse += "\n\n" + generateComplaintData(category, message);
    }

    return finalResponse;
}

/* -----------------------------
   LETTER GENERATION
------------------------------ */

async function generateLetter(complaintData) {
    return `To,
The Labour Officer,

Subject: Complaint regarding ${complaintData.category}

Respected Sir/Madam,

I wish to formally lodge a complaint regarding ${complaintData.summary}.

This matter falls under ${complaintData.applicable_sections?.join(", ") || "relevant labour laws"}.

I request appropriate action at the earliest.

Sincerely,
${complaintData.complainant_name}
Date: ${new Date().toLocaleDateString()}`;
}

module.exports = { chat, generateLetter };