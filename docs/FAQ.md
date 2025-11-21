# FAQ

**Q: What AI model does SHIFT use?**
A: Z.AI GLm-5 via the OpenAI-compatible chat completions API at `https://api.z.ai/api/coding/paas/v4`.

**Q: Where is user data stored?**
A: In a local SQLite database managed by `better-sqlite3`. No cloud storage.

**Q: Can I use a different AI provider?**
A: You would need to modify `server/index.js` to change the `generateAI()` function. The API follows the OpenAI chat completions format, so any compatible provider should work.

**Q: How do I reset my profile?**
A: Clear localStorage (`shift_user_id`) in the browser and delete the SQLite database file.

**Q: Is there authentication?**
A: No. The app uses a UUID stored in localStorage to identify users. There is no login system.

**Q: How do protocols work?**
A: Protocols are multi-step guided experiences defined in `server/protocols.js`. Each step can optionally trigger AI generation that streams back to the client via SSE.

**Q: Can I add custom protocols?**
A: Yes. Add protocol definitions to the `PROTOCOLS` array in `server/protocols.js`. Each protocol has steps with optional `ai_prompt` templates.

**Q: What happens if the AI API is down?**
A: SSE endpoints will return an error event. The scanner and protocol steps that require AI will fail gracefully with an error message.
