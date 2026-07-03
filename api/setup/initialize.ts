import { buildSetupInitializeResponse } from '../../apps/server/src/setup/http.js';

type SetupRequest = {
  headers?: {
    cookie?: string;
  };
  method?: string;
};

type JsonResponse = {
  status: (code: number) => JsonResponse;
  json: (body: unknown) => void;
  setHeader?: (name: string, value: string | string[]) => void;
};

export default async function handler(request: SetupRequest, response: JsonResponse) {
  const payload = await buildSetupInitializeResponse({
    cookieHeader: request.headers?.cookie,
    method: request.method,
    source: process.env
  });

  if (payload.setCookie) {
    response.setHeader?.('Set-Cookie', payload.setCookie);
  }

  response.status(payload.status).json(payload.body);
}
