# Project Info

This file contains key details and technical specifications about the LearnWise AI project.

## LLM Models Configuration

The AI capabilities of the website (such as the **Learning Doctor**, **Career Simulator**, and **Backward Learning Path Generator**) are handled by a unified AI Service backend (`backend/src/services/aiService.js`). It is configured to run on the following LLM models depending on the keys supplied in the `backend/.env` file:

1. **Primary Model**: **Gemini 1.5 Flash** (`gemini-1.5-flash`)
   - Triggered when the `GEMINI_API_KEY` environment variable is defined.
   
2. **Fallback Model**: **OpenAI GPT-4** (or any model specified via the `OPENAI_MODEL` environment variable, defaulting to `gpt-4`)
   - Triggered when the `OPENAI_API_KEY` environment variable is defined (used only if `GEMINI_API_KEY` is not present).

3. **Rule-Based Mock fallback**:
   - Used automatically when neither environment variable is configured, ensuring the application remains functional offline or without API credits.
