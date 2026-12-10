export declare function runChatAgent(prompt: string, resume?: string): AsyncGenerator<{
    type: "text";
    text: string;
    session_id: string;
} | {
    type: "done";
    session_id: string;
    text?: undefined;
}, void, unknown>;
//# sourceMappingURL=chatAgentService.d.ts.map