import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { query } from '@anthropic-ai/claude-agent-sdk';
import { chatConfigService } from './chatConfigService.js';
const workspace = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../architect');
export async function* runChatAgent(prompt, resume) {
    const config = await chatConfigService.getActiveGlobalConfig();
    if (!config)
        throw new Error('Chat is not connected. Save the connection settings first.');
    const token = process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN;
    if (!token)
        throw new Error('Set ANTHROPIC_API_KEY or ANTHROPIC_AUTH_TOKEN in the backend environment.');
    if (config.api_url) {
        const endpoint = new URL(config.api_url);
        if (!['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname)) {
            throw new Error('The API URL must use localhost to keep backend credentials local.');
        }
    }
    const messages = query({
        prompt,
        options: {
            cwd: workspace,
            model: config.model,
            resume,
            tools: ['Read', 'Write', 'Edit', 'Glob', 'Grep'],
            allowedTools: ['Read', 'Write', 'Edit', 'Glob', 'Grep'],
            disallowedTools: ['Bash', 'Agent', 'WebSearch', 'WebFetch', 'NotebookEdit', 'Skill', 'Task', 'TaskOutput', 'TaskStop'],
            permissionMode: 'acceptEdits',
            settingSources: [],
            maxTurns: 8,
            maxBudgetUsd: 2,
            persistSession: true,
            env: { ...process.env, ...(config.api_url ? { ANTHROPIC_BASE_URL: config.api_url } : {}) },
        },
    });
    for await (const message of messages) {
        if (message.type === 'assistant') {
            const text = message.message.content
                .filter((block) => block.type === 'text')
                .map((block) => block.text)
                .join('');
            if (text)
                yield { type: 'text', text, session_id: message.session_id };
        }
        else if (message.type === 'result') {
            if (message.subtype !== 'success')
                throw new Error(message.subtype === 'error_during_execution' ? message.errors.join('; ') : `Agent ended: ${message.subtype}`);
            yield { type: 'done', session_id: message.session_id };
        }
    }
}
//# sourceMappingURL=chatAgentService.js.map