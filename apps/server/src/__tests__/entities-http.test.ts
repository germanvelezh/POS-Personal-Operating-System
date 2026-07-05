import { describe, expect, it, vi } from 'vitest';

import type { GoogleAuthConfig } from '../auth/config.js';
import { createSessionCookie, type AuthSession } from '../auth/session.js';
import {
  buildEntityCollectionResponse,
  buildEntityItemResponse,
  type EntityRepositoriesFactory,
  type EntityWorkspaceAdapterFactory
} from '../entities/http.js';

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

function createFakeRepositories() {
  const clients = {
    create: vi.fn(async (body) => ({
      cliente_id: 'CLI-20260624-ABCD',
      estado: 'prospecto',
      fecha_actualizacion: '2026-06-24T00:00:00.000Z',
      fecha_creacion: '2026-06-24T00:00:00.000Z',
      naturaleza: 'empresa',
      nombre: body.nombre,
      tipo_cliente: 'externo'
    })),
    delete: vi.fn(async (id) => ({ cliente_id: id, estado: 'inactivo', nombre: 'Acme SAS' })),
    get: vi.fn(async (id) => ({ cliente_id: id, estado: 'activo', nombre: 'Acme SAS' })),
    list: vi.fn(async () => [
      { cliente_id: 'CLI-1', estado: 'activo', nombre: 'Acme SAS' },
      { cliente_id: 'CLI-2', estado: 'prospecto', nombre: 'Nova Labs' }
    ]),
    update: vi.fn(async (id, patch) => ({
      cliente_id: id,
      estado: 'activo',
      nombre: patch.nombre
    }))
  };
  const configuration = {
    get: vi.fn(async (key) => ({
      clave: key,
      valor: key === 'DRIVE_ROOT_FOLDER_ID' ? 'root-folder' : 'CLI-INTERNAL'
    }))
  };
  const ideas = {
    create: vi.fn(async (body) => ({
      cliente_id: body.cliente_id,
      descripcion: body.descripcion,
      estado: body.estado,
      idea_id: 'IDE-20260624-ABCD',
      titulo: body.titulo
    })),
    delete: vi.fn(),
    get: vi.fn(),
    list: vi.fn(async () => []),
    update: vi.fn()
  };

  return {
    activityLog: {},
    clients,
    configuration,
    contacts: {},
    contracts: {},
    documents: {},
    ideas,
    invoices: {},
    learnings: {},
    milestones: {},
    needs: {},
    opportunities: {},
    payments: {},
    projects: {},
    proposals: {},
    relations: {},
    research: {},
    results: {},
    tasks: {},
    validations: {}
  };
}

describe('entity HTTP handlers', () => {
  it('rejects CRUD requests when Google is not connected', async () => {
    const response = await buildEntityCollectionResponse({
      cookieHeader: undefined,
      entity: 'clients',
      method: 'GET',
      source
    });

    expect(response).toMatchObject({
      body: { error: 'google_not_connected' },
      status: 401
    });
  });

  it('lists records with search and status filters', async () => {
    const repositories = createFakeRepositories();
    const factory: EntityRepositoriesFactory = vi.fn(async () => repositories as never);

    const response = await buildEntityCollectionResponse({
      cookieHeader,
      entity: 'clients',
      method: 'GET',
      query: { search: 'acme', status: 'activo' },
      repositoriesFactory: factory,
      source
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      entity: 'clients',
      records: [{ cliente_id: 'CLI-1', estado: 'activo', nombre: 'Acme SAS' }]
    });
  });

  it('creates clients with defaults and activity options', async () => {
    const repositories = createFakeRepositories();
    const factory: EntityRepositoriesFactory = vi.fn(async () => repositories as never);

    const response = await buildEntityCollectionResponse({
      body: { nombre: 'Acme SAS' },
      cookieHeader,
      entity: 'clients',
      method: 'POST',
      repositoriesFactory: factory,
      source
    });

    expect(response.status).toBe(201);
    expect(repositories.clients.create).toHaveBeenCalledWith(
      expect.objectContaining({
        estado: 'prospecto',
        naturaleza: 'empresa',
        nombre: 'Acme SAS',
        tipo_cliente: 'externo'
      }),
      { actor: 'Germán' }
    );
  });

  it('adds a Drive folder when creating clients with the workspace adapter', async () => {
    const repositories = createFakeRepositories();
    const factory: EntityRepositoriesFactory = vi.fn(async () => repositories as never);
    const workspaceAdapter = {
      createDocument: vi.fn(),
      ensureFolder: vi.fn(async () => ({
        id: 'folder-client',
        name: 'Cliente - Acme SAS',
        url: 'https://drive.google.com/drive/folders/folder-client'
      }))
    };
    const workspaceAdapterFactory: EntityWorkspaceAdapterFactory = vi.fn(
      async () => workspaceAdapter
    );

    const response = await buildEntityCollectionResponse({
      body: { nombre: 'Acme SAS' },
      cookieHeader,
      entity: 'clients',
      method: 'POST',
      repositoriesFactory: factory,
      source,
      workspaceAdapterFactory
    });

    expect(response.status).toBe(201);
    expect(workspaceAdapter.ensureFolder).toHaveBeenCalledWith({
      name: 'Cliente - Acme SAS',
      parentId: 'root-folder'
    });
    expect(repositories.clients.create).toHaveBeenCalledWith(
      expect.objectContaining({
        drive_folder_id: 'folder-client',
        drive_folder_url: 'https://drive.google.com/drive/folders/folder-client'
      }),
      { actor: 'Germán' }
    );
  });

  it('uses the internal client for ideas without an external client', async () => {
    const repositories = createFakeRepositories();
    const factory: EntityRepositoriesFactory = vi.fn(async () => repositories as never);

    const response = await buildEntityCollectionResponse({
      body: {
        descripcion: 'Automatizar reportes',
        titulo: 'Reporte semanal automático'
      },
      cookieHeader,
      entity: 'ideas',
      method: 'POST',
      repositoriesFactory: factory,
      source
    });

    expect(response.status).toBe(201);
    expect(repositories.ideas.create).toHaveBeenCalledWith(
      expect.objectContaining({
        cliente_id: 'CLI-INTERNAL',
        estado: 'capturada',
        origen: 'idea_suelta',
        tipo: 'otro'
      }),
      { actor: 'Germán' }
    );
  });

  it('uses the internal client for needs without an external client', async () => {
    const repositories = createFakeRepositories();

    repositories.needs = {
      create: vi.fn(async (body: Record<string, unknown>) => ({
        necesidad_id: 'NEC-20260703-ABCD',
        ...body
      }))
    } as never;

    const factory: EntityRepositoriesFactory = vi.fn(async () => repositories as never);

    const response = await buildEntityCollectionResponse({
      body: {
        descripcion: 'El reporte semanal se arma a mano'
      },
      cookieHeader,
      entity: 'needs',
      method: 'POST',
      repositoriesFactory: factory,
      source
    });

    expect(response.status).toBe(201);
    expect((repositories.needs as { create: ReturnType<typeof vi.fn> }).create).toHaveBeenCalledWith(
      expect.objectContaining({
        cliente_id: 'CLI-INTERNAL',
        descripcion: 'El reporte semanal se arma a mano',
        estado: 'nueva'
      }),
      { actor: 'Germán' }
    );
  });

  it('lists payments even though they have no status field', async () => {
    const repositories = createFakeRepositories();

    repositories.payments = {
      list: vi.fn(async () => [
        { pago_id: 'PAG-1', factura_id: 'FAC-1', cliente_id: 'CLI-1', valor_pagado: 100 }
      ])
    } as never;

    const factory: EntityRepositoriesFactory = vi.fn(async () => repositories as never);

    const response = await buildEntityCollectionResponse({
      cookieHeader,
      entity: 'payments',
      method: 'GET',
      query: { status: 'pagada' },
      repositoriesFactory: factory,
      source
    });

    expect(response.status).toBe(200);
    expect((response.body as { records: unknown[] }).records).toHaveLength(1);
  });

  it('rejects milestones without a project', async () => {
    const repositories = createFakeRepositories();
    const factory: EntityRepositoriesFactory = vi.fn(async () => repositories as never);

    const response = await buildEntityCollectionResponse({
      body: {
        titulo: 'Entrega fase 1'
      },
      cookieHeader,
      entity: 'milestones',
      method: 'POST',
      repositoriesFactory: factory,
      source
    });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({ error: 'missing_required_field' });
  });

  it('recalculates the project semaphore when a task write leaves overdue tasks', async () => {
    const repositories = createFakeRepositories();
    const projects = {
      get: vi.fn(async (id) => ({
        estado: 'activo',
        proxima_accion: 'Entregar maqueta',
        proyecto_id: id,
        semaforo: 'verde',
        titulo: 'Proyecto Web'
      })),
      update: vi.fn(async (id, patch) => ({ proyecto_id: id, ...patch }))
    };
    const tasks = {
      create: vi.fn(async (body) => ({ tarea_id: 'TAR-NEW', ...body })),
      list: vi.fn(async () => [
        {
          estado: 'pendiente',
          fecha_vencimiento: '2020-01-01',
          prioridad: 'media',
          proyecto_id: 'PRO-1',
          tarea_id: 'TAR-NEW'
        }
      ])
    };

    repositories.projects = projects as never;
    repositories.tasks = tasks as never;

    const factory: EntityRepositoriesFactory = vi.fn(async () => repositories as never);

    const response = await buildEntityCollectionResponse({
      body: {
        fecha_vencimiento: '2020-01-01',
        proyecto_id: 'PRO-1',
        titulo: 'Maqueta home'
      },
      cookieHeader,
      entity: 'tasks',
      method: 'POST',
      repositoriesFactory: factory,
      source
    });

    expect(response.status).toBe(201);
    expect(projects.update).toHaveBeenCalledWith(
      'PRO-1',
      { semaforo: 'amarillo' },
      { actor: 'Germán' }
    );
  });

  it('gets, updates and deletes item records', async () => {
    const repositories = createFakeRepositories();
    const factory: EntityRepositoriesFactory = vi.fn(async () => repositories as never);

    await expect(
      buildEntityItemResponse({
        cookieHeader,
        entity: 'clients',
        id: 'CLI-1',
        method: 'GET',
        repositoriesFactory: factory,
        source
      })
    ).resolves.toMatchObject({
      body: { record: { cliente_id: 'CLI-1', nombre: 'Acme SAS' } },
      status: 200
    });

    await buildEntityItemResponse({
      body: { nombre: 'Acme Updated' },
      cookieHeader,
      entity: 'clients',
      id: 'CLI-1',
      method: 'PUT',
      repositoriesFactory: factory,
      source
    });
    await buildEntityItemResponse({
      cookieHeader,
      entity: 'clients',
      id: 'CLI-1',
      method: 'DELETE',
      repositoriesFactory: factory,
      source
    });

    expect(repositories.clients.update).toHaveBeenCalledWith(
      'CLI-1',
      { nombre: 'Acme Updated' },
      { actor: 'Germán' }
    );
    expect(repositories.clients.delete).toHaveBeenCalledWith('CLI-1', { actor: 'Germán' });
  });

  it('adds a Drive folder when updating old clients without one', async () => {
    const repositories = createFakeRepositories();
    repositories.clients.get = vi.fn(async (id) => ({
      cliente_id: id,
      drive_folder_id: '',
      drive_folder_url: '',
      estado: 'activo',
      nombre: 'Cliente viejo'
    }));
    const factory: EntityRepositoriesFactory = vi.fn(async () => repositories as never);
    const workspaceAdapter = {
      createDocument: vi.fn(),
      ensureFolder: vi.fn(async () => ({
        id: 'folder-client',
        name: 'Cliente - Cliente viejo actualizado',
        url: 'https://drive.google.com/drive/folders/folder-client'
      }))
    };
    const workspaceAdapterFactory: EntityWorkspaceAdapterFactory = vi.fn(
      async () => workspaceAdapter
    );
    const request = {
      body: { nombre: 'Cliente viejo actualizado' },
      cookieHeader,
      entity: 'clients',
      id: 'CLI-OLD',
      method: 'PUT',
      repositoriesFactory: factory,
      source,
      workspaceAdapterFactory
    } as Parameters<typeof buildEntityItemResponse>[0] & {
      workspaceAdapterFactory: EntityWorkspaceAdapterFactory;
    };

    const response = await buildEntityItemResponse(request);

    expect(response.status).toBe(200);
    expect(workspaceAdapter.ensureFolder).toHaveBeenCalledWith({
      name: 'Cliente - Cliente viejo actualizado',
      parentId: 'root-folder'
    });
    expect(repositories.clients.update).toHaveBeenCalledWith(
      'CLI-OLD',
      expect.objectContaining({
        drive_folder_id: 'folder-client',
        drive_folder_url: 'https://drive.google.com/drive/folders/folder-client',
        nombre: 'Cliente viejo actualizado'
      }),
      { actor: 'Germán' }
    );
  });
});
