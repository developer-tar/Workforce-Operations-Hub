import OpenAI from "openai";

const baseURL = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
const apiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;

export const openai =
  baseURL && apiKey
    ? new OpenAI({
        apiKey,
        baseURL,
      })
    : null;

// import OpenAI from "openai";

// if (!process.env.AI_INTEGRATIONS_OPENAI_BASE_URL) {
//   throw new Error(
//     "AI_INTEGRATIONS_OPENAI_BASE_URL must be set. Did you forget to provision the OpenAI AI integration?",
//   );
// }

// if (!process.env.AI_INTEGRATIONS_OPENAI_API_KEY) {
//   throw new Error(
//     "AI_INTEGRATIONS_OPENAI_API_KEY must be set. Did you forget to provision the OpenAI AI integration?",
//   );
// }

// export const openai = new OpenAI({
//   apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
//   baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
// });
