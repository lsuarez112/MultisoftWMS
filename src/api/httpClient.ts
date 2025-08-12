// httpClient.ts
export type MTSOkStatus = 'OK' | 'SUCCESS';
export type MTSUnauthStatus = 'UNAUTHENTICATED';
export type MTSResponseBase = { status: string; statusMsg?: string;[k: string]: unknown };

export type HttpOptions = {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    body?: unknown;
    headers?: Record<string, string>;
    timeoutMs?: number;
    acceptedStatusCodes?: string[];
};

type HttpClientConfig = {
    baseURL: string;
    getAuthToken?: () => string | null;
    defaultHeaders?: Record<string, string>;
    defaultTimeoutMs?: number;
    acceptedStatusCodes?: string[];
    throttleMs?: number;
    loginRedirectUrl?: string;
};

export class HttpClient {
    private lastRequestAt = 0;

    private cfg: HttpClientConfig;

    constructor(cfg: HttpClientConfig) {
        this.cfg = cfg;
    }

    private async throttle() {
        const now = Date.now();
        const waitFor = (this.cfg.throttleMs ?? 0) - (now - this.lastRequestAt);
        if (waitFor > 0) {
            await new Promise(r => setTimeout(r, waitFor));
        }
        this.lastRequestAt = Date.now();
    }

    async request<TResp extends MTSResponseBase = MTSResponseBase>(
        path: string,
        options: HttpOptions = {}
    ): Promise<TResp> {
        await this.throttle();

        const {
            method = 'GET',
            body,
            headers = {},
            timeoutMs = this.cfg.defaultTimeoutMs ?? 60_000,
            acceptedStatusCodes = this.cfg.acceptedStatusCodes ?? ['OK', 'SUCCESS'],
        } = options;

        const url = this.cfg.baseURL ? `${this.cfg.baseURL}${path}` : path;

        const finalHeaders: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(this.cfg.defaultHeaders ?? {}),
            ...headers,
        };

        const token = this.cfg.getAuthToken?.();
        if (token) finalHeaders['Authorization'] = `Bearer ${token}`;

        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), timeoutMs);

        try {
            const res = await fetch(url, {
                method,
                headers: finalHeaders,
                body: body != null ? JSON.stringify(body) : undefined,
                signal: ctrl.signal,
            });

            const data = (await res.json()) as TResp;

            if (data?.status === 'UNAUTHENTICATED') {
                console.warn('Usuario no autenticado, redirigiendo al login...');
                if (this.cfg.loginRedirectUrl) {
                    window.location.href = this.cfg.loginRedirectUrl;
                }
                throw new Error('Usuario no autenticado');
            }

            if (!acceptedStatusCodes.includes(String(data?.status))) {
                throw new Error(`MTS Error @ ${path}: ${data?.statusMsg ?? 'Unknown status'}`);
            }

            return data;
        } catch (err: any) {
            if (err?.name === 'AbortError') {
                throw new Error(`Timeout @ ${path} (${timeoutMs}ms)`);
            }
            throw new Error(err?.message ?? `HTTP error @ ${path}`);
        } finally {
            clearTimeout(t);
        }
    }

    get<T extends MTSResponseBase = MTSResponseBase>(path: string, opts?: Omit<HttpOptions, 'method' | 'body'>) {
        return this.request<T>(path, { ...opts, method: 'GET' });
    }

    post<T extends MTSResponseBase = MTSResponseBase>(path: string, body?: unknown, opts?: Omit<HttpOptions, 'method'>) {
        return this.request<T>(path, { ...opts, method: 'POST', body });
    }
}
