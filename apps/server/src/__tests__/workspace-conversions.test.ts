import { describe, expect, it, vi } from 'vitest';

import type { GoogleAuthConfig } from '../auth/config.js';
import { createSessionCookie, type AuthSession } from '../auth/session.js';
import {
  buildWorkspaceResponse,
  type WorkspaceRepositoriesFactory
} from '../workspace/http.js';

const source = {
  ALLOWED_GOOGLE_EMAIL: 'germanvelezh@gmail.com',
  GOOGLE_CLIENT_ID: 'client-id',
  GOOGLE_CLIENT_SECRET: 'client-secret',
  GOOGLE_REDIRECT_URI: 'https://app.example.com/auth/google/callback',
  PUBLIC_APP_URL: 'https://app.example.com',
  SESSION_SECRET: 'x'.repeat(32)
};

const session: AuthSession = {
  accessToken: 'access-token',
  connectedAt: '2026-06-24T00:00:00.000Z',
  email: 'germanvelezh@gmail.com',
  expiryDate: 1782260000000,
  name: 'German Velez',
  refreshToken: 'refresh-token'
};

const cookieHeader = createSessionCookie(
  session,
  {
    allowedGoogleEmail: 'germanvelezh@gmail.com',
    clientId: 'client-id',
    clientSecret: 'client-secret',
    cookies: {
      sameSite: 'Lax',
      secure: true
    },
    publicAppUrl: 'https://app.example.com',
    redirectUri: 'https://app.example.com/auth/google/callback',
    scopes: [],
    sessionSecret: 'x'.repeat(32)
  } satisfies GoogleAuthConfig
);

function createRepositories() {
  return {
    configuration: {
      get: vi.fn(async (key) => ({
        clave: key,
        valor: key === 'CLIENTE_INTERNO_ID' ? 'CLI-INT' : ''
      }))
    },
    ideas: {
      create: vi.fn(async (body) => ({ idea_id: 'IDE-NEW', ...body })),
      get: vi.fn(async (id) => ({
        cliente_id: 'CLI-1',
        descripcion: 'Automatizar el reporte semanal',
        estado: 'aprobada',
        idea_id: id,
        titulo: 'Reporte semanal'
      })),
      update: vi.fn(async (id, patch) => ({ idea_id: id, ...patch }))
    },
    learnings: {
      create: vi.fn(async (body) => ({ aprendizaje_id: 'APR-1', ...body }))
    },
    needs: {
      get: vi.fn(async (id) => ({
        cliente_id: '',
        descripcion: 'Cliente pide tablero de indicadores',
        estado: 'nueva',
        necesidad_id: id
      })),
      update: vi.fn(async (id, patch) => ({ necesidad_id: id, ...patch }))
    },
    opportunities: {
      create: vi.fn(async (body) => ({ oportunidad_id: 'OPP-NEW', ...body })),
      get: vi.fn(async (id) => ({
        cliente_id: 'CLI-1',
        estado: 'negociacion',
        oportunidad_id: id,
        proyecto_id: '',
        titulo: 'Retainer anual'
      })),
      update: vi.fn(async (id, patch) => ({ oportunidad_id: id, ...patch }))
    },
    projects: {
      create: vi.fn(async (body) => ({ proyecto_id: 'PRO-NEW', ...body })),
      get: vi.fn(async (id) => ({
        cliente_id: 'CLI-1',
        estado: 'activo',
        proyecto_id: id,
        titulo: 'Proyecto A'
      })),
      update: vi.fn(async (id, patch) => ({ proyecto_id: id, ...patch }))
    },
    relations: {
      create: vi.fn(async (body) => ({ relacion_id: 'REL-1', ...body }))
    },
    results: {
      create: vi.fn(async (body) => ({ resultado_id: 'RES-1', ...body }))
    },
    tasks: {
      create: vi.fn(async (body) => ({ tarea_id: 'TAR-NEW', ...body }))
    }
  };
}

function createRepositoriesFactory(repositories: ReturnType<typeof createRepositories>) {
  const factory: WorkspaceRepositoriesFactory = vi.fn(async () => repositories as never);

  return factory;
}

describe('workspace conversions HTTP handler', () => {
  it('converts an idea into a project with backlink and relation', async () => {
    const repositories = createRepositories();

    const response = await buildWorkspaceResponse({
      body: { action: 'convert_idea_to_project', entity: 'ideas', id: 'IDE-1' },
      cookieHeader,
      method: 'POST',
      repositoriesFactory: createRepositoriesFactory(repositories),
      source
    });

    expect(response.status).toBe(200);
    expect(repositories.projects.create).toHaveBeenCalledWith(
      expect.objectContaining({
        cliente_id: 'CLI-1',
        estado: 'planeado',
        origen: 'idea',
        origen_id: 'IDE-1',
        responsable: 'Germán',
        titulo: 'Reporte semanal'
      }),
      { actor: 'Germán' }
    );
    expect(repositories.ideas.update).toHaveBeenCalledWith(
      'IDE-1',
      { estado: 'convertida_proyecto', proyecto_id: 'PRO-NEW' },
      { actor: 'Germán' }
    );
    expect(repositories.relations.create).toHaveBeenCalledWith(
      {
        entidad_a_id: 'IDE-1',
        entidad_a_tipo: 'ideas',
        entidad_b_id: 'PRO-NEW',
        entidad_b_tipo: 'projects',
        relacion: 'convertido_en'
      },
      { actor: 'Germán' }
    );
    expect(response.body).toMatchObject({
      action: 'convert_idea_to_project',
      created: {
        entity: 'projects',
        record: { origen: 'idea', origen_id: 'IDE-1', proyecto_id: 'PRO-NEW' }
      },
      record: { estado: 'convertida_proyecto', idea_id: 'IDE-1', proyecto_id: 'PRO-NEW' },
      relation: { relacion: 'convertido_en', relacion_id: 'REL-1' }
    });
  });

  it('rejects converting a need into a task without proyecto_id', async () => {
    const repositories = createRepositories();

    const response = await buildWorkspaceResponse({
      body: { action: 'convert_need_to_task', entity: 'needs', id: 'NEC-1' },
      cookieHeader,
      method: 'POST',
      repositoriesFactory: createRepositoriesFactory(repositories),
      source
    });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: 'validation_failed' });
    expect(repositories.tasks.create).not.toHaveBeenCalled();
    expect(repositories.needs.update).not.toHaveBeenCalled();
    expect(repositories.relations.create).not.toHaveBeenCalled();
  });

  it('converts a need into a task inside the given project', async () => {
    const repositories = createRepositories();

    const response = await buildWorkspaceResponse({
      body: {
        action: 'convert_need_to_task',
        entity: 'needs',
        id: 'NEC-1',
        payload: { proyecto_id: 'PRO-1' }
      },
      cookieHeader,
      method: 'POST',
      repositoriesFactory: createRepositoriesFactory(repositories),
      source
    });

    expect(response.status).toBe(200);
    expect(repositories.tasks.create).toHaveBeenCalledWith(
      expect.objectContaining({
        estado: 'pendiente',
        prioridad: 'media',
        proyecto_id: 'PRO-1',
        titulo: 'Cliente pide tablero de indicadores'
      }),
      { actor: 'Germán' }
    );
    expect(repositories.needs.update).toHaveBeenCalledWith(
      'NEC-1',
      { estado: 'convertida_tarea' },
      { actor: 'Germán' }
    );
    expect(repositories.relations.create).toHaveBeenCalledWith(
      expect.objectContaining({
        entidad_a_id: 'NEC-1',
        entidad_a_tipo: 'needs',
        entidad_b_id: 'TAR-NEW',
        entidad_b_tipo: 'tasks'
      }),
      { actor: 'Germán' }
    );
    expect(response.body).toMatchObject({
      action: 'convert_need_to_task',
      created: { entity: 'tasks', record: { tarea_id: 'TAR-NEW' } },
      record: { estado: 'convertida_tarea', necesidad_id: 'NEC-1' }
    });
  });

  it('creates a project from an opportunity and marks it as ganada', async () => {
    const repositories = createRepositories();

    const response = await buildWorkspaceResponse({
      body: { action: 'create_project_from_opportunity', entity: 'opportunities', id: 'OPP-1' },
      cookieHeader,
      method: 'POST',
      repositoriesFactory: createRepositoriesFactory(repositories),
      source
    });

    expect(response.status).toBe(200);
    expect(repositories.projects.create).toHaveBeenCalledWith(
      expect.objectContaining({
        cliente_id: 'CLI-1',
        facturable: true,
        origen: 'oportunidad',
        origen_id: 'OPP-1',
        titulo: 'Retainer anual'
      }),
      { actor: 'Germán' }
    );
    expect(repositories.opportunities.update).toHaveBeenCalledWith(
      'OPP-1',
      { estado: 'ganada', proyecto_id: 'PRO-NEW' },
      { actor: 'Germán' }
    );
    expect(response.body).toMatchObject({
      action: 'create_project_from_opportunity',
      created: { entity: 'projects', record: { proyecto_id: 'PRO-NEW' } },
      record: { estado: 'ganada', oportunidad_id: 'OPP-1', proyecto_id: 'PRO-NEW' },
      relation: { entidad_a_tipo: 'opportunities', entidad_b_tipo: 'projects' }
    });
  });

  it('closes a project capturing result and learning', async () => {
    const repositories = createRepositories();

    const response = await buildWorkspaceResponse({
      body: {
        action: 'close_project',
        entity: 'projects',
        id: 'PRO-1',
        payload: {
          aprendizaje: {
            descripcion: 'Definir alcance antes de cotizar',
            que_funciono: 'Entregas semanales'
          },
          resultado: {
            conclusion: 'Superó lo esperado',
            metrica: 'MRR',
            tipo: 'financiero',
            valor_esperado: '10',
            valor_real: '12'
          }
        }
      },
      cookieHeader,
      method: 'POST',
      repositoriesFactory: createRepositoriesFactory(repositories),
      source
    });

    expect(response.status).toBe(200);
    expect(repositories.results.create).toHaveBeenCalledWith(
      expect.objectContaining({
        cliente_id: 'CLI-1',
        conclusion: 'Superó lo esperado',
        metrica: 'MRR',
        proyecto_id: 'PRO-1',
        tipo: 'financiero'
      }),
      { actor: 'Germán' }
    );
    expect(repositories.learnings.create).toHaveBeenCalledWith(
      expect.objectContaining({
        descripcion: 'Definir alcance antes de cotizar',
        origen: 'proyecto',
        origen_id: 'PRO-1',
        que_funciono: 'Entregas semanales'
      }),
      { actor: 'Germán' }
    );
    expect(repositories.projects.update).toHaveBeenCalledWith(
      'PRO-1',
      { estado: 'cerrado' },
      { actor: 'Germán' }
    );
    expect(repositories.relations.create).toHaveBeenCalledTimes(2);
    expect(repositories.relations.create).toHaveBeenCalledWith(
      expect.objectContaining({
        entidad_a_id: 'PRO-1',
        entidad_a_tipo: 'projects',
        entidad_b_id: 'APR-1',
        entidad_b_tipo: 'learnings'
      }),
      { actor: 'Germán' }
    );
    expect(response.body).toMatchObject({
      action: 'close_project',
      created: { entity: 'results', record: { resultado_id: 'RES-1' } },
      learning: { aprendizaje_id: 'APR-1' },
      record: { estado: 'cerrado', proyecto_id: 'PRO-1' },
      relation: { entidad_b_id: 'RES-1', entidad_b_tipo: 'results' }
    });
  });

  it('requires resultado to close a project', async () => {
    const repositories = createRepositories();

    const response = await buildWorkspaceResponse({
      body: { action: 'close_project', entity: 'projects', id: 'PRO-1', payload: {} },
      cookieHeader,
      method: 'POST',
      repositoriesFactory: createRepositoriesFactory(repositories),
      source
    });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: 'validation_failed' });
    expect(repositories.results.create).not.toHaveBeenCalled();
    expect(repositories.projects.update).not.toHaveBeenCalled();
  });

  it('adds Drive folder fields when converting an idea into a project', async () => {
    const repositories = createRepositories();
    repositories.configuration.get.mockImplementation(async (key) => ({
      clave: key,
      valor:
        key === 'DRIVE_ROOT_FOLDER_ID'
          ? 'root-folder'
          : key === 'CLIENTE_INTERNO_ID'
            ? 'CLI-INT'
            : ''
    }));
    const ensureFolder = vi.fn(async ({ name }: { name: string }) => ({
      id: `FOL-${name}`,
      name,
      url: `https://drive.google.com/drive/folders/${name}`
    }));

    const response = await buildWorkspaceResponse({
      adapterFactory: vi.fn(async () => ({ ensureFolder }) as never),
      body: { action: 'convert_idea_to_project', entity: 'ideas', id: 'IDE-1' },
      cookieHeader,
      method: 'POST',
      repositoriesFactory: createRepositoriesFactory(repositories),
      source
    });

    expect(response.status).toBe(200);
    expect(ensureFolder).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Proyecto - Reporte semanal', parentId: 'root-folder' })
    );
    expect(repositories.projects.create).toHaveBeenCalledWith(
      expect.objectContaining({
        drive_folder_id: 'FOL-Proyecto - Reporte semanal',
        drive_folder_url: expect.stringContaining('https://drive.google.com/')
      }),
      { actor: 'Germán' }
    );
  });

  it('completes the conversion even if the Drive folder cannot be created', async () => {
    const repositories = createRepositories();
    const ensureFolder = vi.fn(async () => {
      throw new Error('drive unavailable');
    });

    const response = await buildWorkspaceResponse({
      adapterFactory: vi.fn(async () => ({ ensureFolder }) as never),
      body: { action: 'convert_idea_to_project', entity: 'ideas', id: 'IDE-1' },
      cookieHeader,
      method: 'POST',
      repositoriesFactory: createRepositoriesFactory(repositories),
      source
    });

    expect(response.status).toBe(200);
    expect(repositories.projects.create).toHaveBeenCalledWith(
      expect.not.objectContaining({ drive_folder_id: expect.anything() }),
      { actor: 'Germán' }
    );
  });

  it('rejects converting an idea that was already converted without writing', async () => {
    const repositories = createRepositories();
    repositories.ideas.get.mockResolvedValueOnce({
      cliente_id: 'CLI-1',
      descripcion: 'Automatizar el reporte semanal',
      estado: 'convertida_proyecto',
      idea_id: 'IDE-1',
      titulo: 'Reporte semanal'
    });

    const response = await buildWorkspaceResponse({
      body: { action: 'convert_idea_to_project', entity: 'ideas', id: 'IDE-1' },
      cookieHeader,
      method: 'POST',
      repositoriesFactory: createRepositoriesFactory(repositories),
      source
    });

    expect(response.status).toBe(409);
    expect(response.body).toMatchObject({ error: 'already_converted' });
    expect(repositories.projects.create).not.toHaveBeenCalled();
    expect(repositories.ideas.update).not.toHaveBeenCalled();
    expect(repositories.relations.create).not.toHaveBeenCalled();
  });
});
