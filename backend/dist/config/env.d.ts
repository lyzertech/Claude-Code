import { z } from 'zod';
declare const envSchema: z.ZodObject<{
    NODE_ENV: z.ZodDefault<z.ZodEnum<{
        development: "development";
        production: "production";
        test: "test";
    }>>;
    PORT: z.ZodDefault<z.ZodPipe<z.ZodString, z.ZodTransform<number, string>>>;
    HOST: z.ZodDefault<z.ZodString>;
    DATABASE_HOST: z.ZodDefault<z.ZodString>;
    DATABASE_PORT: z.ZodDefault<z.ZodPipe<z.ZodString, z.ZodTransform<number, string>>>;
    DATABASE_NAME: z.ZodDefault<z.ZodString>;
    DATABASE_USER: z.ZodDefault<z.ZodString>;
    DATABASE_PASSWORD: z.ZodDefault<z.ZodString>;
    REDIS_HOST: z.ZodDefault<z.ZodString>;
    REDIS_PORT: z.ZodDefault<z.ZodPipe<z.ZodString, z.ZodTransform<number, string>>>;
    REDIS_PASSWORD: z.ZodOptional<z.ZodString>;
    REDIS_DB: z.ZodDefault<z.ZodPipe<z.ZodString, z.ZodTransform<number, string>>>;
    WS_CORS_ORIGIN: z.ZodDefault<z.ZodString>;
    WS_PATH: z.ZodDefault<z.ZodString>;
    LOG_LEVEL: z.ZodDefault<z.ZodEnum<{
        trace: "trace";
        debug: "debug";
        info: "info";
        warn: "warn";
        error: "error";
        fatal: "fatal";
    }>>;
    LOG_PRETTY: z.ZodDefault<z.ZodPipe<z.ZodString, z.ZodTransform<boolean, string>>>;
}, z.core.$strip>;
export declare const env: {
    NODE_ENV: "development" | "production" | "test";
    PORT: number;
    HOST: string;
    DATABASE_HOST: string;
    DATABASE_PORT: number;
    DATABASE_NAME: string;
    DATABASE_USER: string;
    DATABASE_PASSWORD: string;
    REDIS_HOST: string;
    REDIS_PORT: number;
    REDIS_DB: number;
    WS_CORS_ORIGIN: string;
    WS_PATH: string;
    LOG_LEVEL: "trace" | "debug" | "info" | "warn" | "error" | "fatal";
    LOG_PRETTY: boolean;
    REDIS_PASSWORD?: string | undefined;
};
export type Env = z.infer<typeof envSchema>;
export {};
//# sourceMappingURL=env.d.ts.map