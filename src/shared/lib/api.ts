const TOKEN_KEY = 'flex_token';
const USER_KEY = 'flex_user';

export type SessionUser = {name?: string; email?: string};

export const session = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  getUser: (): SessionUser => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY) || '{}');
    } catch {
      return {};
    }
  },
  save: (token: string, user: SessionUser) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

/** Erro de API com o status HTTP, para o React Query não repetir 401. */
export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function readApiError(response: Response, fallback: string) {
  const text = await response.text();

  if (!text) {
    return fallback;
  }

  try {
    const data = JSON.parse(text) as {error?: string};
    return data.error || fallback;
  } catch {
    return text;
  }
}

type ApiOptions = Omit<RequestInit, 'body'> & {
  body?: unknown;
  /** Rotas públicas não mandam token nem redirecionam no 401. */
  auth?: boolean;
};

/**
 * fetch para a API: põe o token, serializa JSON, lê a mensagem de erro do servidor
 * e, se a sessão expirou (401), limpa o login e volta para /login.
 */
export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const {body, auth = true, headers, ...rest} = options;
  const token = auth ? session.getToken() : null;

  let response: Response;
  try {
    response = await fetch(path, {
      ...rest,
      headers: {
        ...(body !== undefined ? {'Content-Type': 'application/json'} : {}),
        ...(token ? {Authorization: `Bearer ${token}`} : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    throw new ApiError(getRequestErrorMessage(error), 0);
  }

  if (response.status === 401 && auth) {
    session.clear();
    if (window.location.pathname !== '/login') {
      window.location.assign('/login?expirado=1');
    }
    throw new ApiError('Sua sessão expirou. Entre novamente.', 401);
  }

  if (!response.ok) {
    throw new ApiError(await readApiError(response, 'Algo deu errado. Tente de novo.'), response.status);
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}

export function getRequestErrorMessage(error: unknown, fallback?: string) {
  const defaultMessage =
    fallback ||
    'Não foi possível conectar ao servidor. Confira se o PostgreSQL do Docker está ativo e se o projeto foi iniciado com npm run dev.';

  if (error instanceof TypeError && /fetch/i.test(error.message)) {
    return defaultMessage;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return defaultMessage;
}
