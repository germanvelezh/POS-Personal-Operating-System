import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, vi } from 'vitest';

import { App } from '../app/App';

const disconnectedStatus = {
  configured: true,
  connected: false,
  email: null,
  name: null,
  picture: null,
  allowedGoogleEmail: 'germanvelezh@gmail.com'
};

const emptyDashboard = {
  generatedAt: '2026-06-24T00:00:00.000Z',
  ideasByStatus: {},
  metrics: {
    activeProjects: 0,
    billableInvoices: 0,
    billableInvoiceValue: 0,
    criticalTasks: 0,
    funnelValue: 0,
    openOpportunities: 0,
    overdueInvoices: 0,
    overdueInvoiceValue: 0,
    redProjects: 0,
    tasksThisWeek: 0
  },
  missingNextActions: {
    count: 0,
    items: []
  },
  projectTraffic: {
    amarillo: 0,
    rojo: 0,
    verde: 0
  },
  recentActivity: [],
  topProjects: [],
  priorities: [],
  funnel: [],
  invoiceBuckets: [],
  nextActions: []
};

describe('Startup OS Personal shell', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => ({
        ok: true,
        json: async () => (String(input) === '/api/dashboard' ? emptyDashboard : disconnectedStatus)
      }))
    );
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    window.history.pushState({}, '', '/');
  });

  it('renders the executive cockpit navigation and setup actions', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect((await screen.findAllByText('Google no conectado')).length).toBeGreaterThan(0);
    expect(screen.getByText('Startup OS Personal')).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /^Hoy$/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Trabajo' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'CRM' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Descubrimiento' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Finanzas' })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: 'Más' }).length).toBeGreaterThan(0);

    await user.click(screen.getByRole('button', { name: 'Trabajo' }));
    expect(screen.getByRole('link', { name: /Proyectos/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Tareas/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'CRM' }));
    expect(screen.getByRole('link', { name: /Clientes/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Oportunidades/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Descubrimiento' }));
    expect(screen.getByRole('link', { name: /Ideas/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Investigaciones/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Finanzas' }));
    expect(screen.getByRole('link', { name: /Facturas/i })).toBeInTheDocument();

    const moreButtons = screen.getAllByRole('button', { name: 'Más' });
    expect(moreButtons.length).toBeGreaterThan(0);
    await user.click(moreButtons[0]!);
    expect(screen.getByRole('link', { name: /Entrenamientos/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /^Propuestas$/i })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Documentos/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Automatizaciones/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Configuracion/i })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Conectar Google/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: /Inicializar sistema/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Hoy$/i })).toBeInTheDocument();
    expect(screen.getAllByText(/Tareas críticas/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Funnel abierto/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/Agenda de hoy/i)).toBeInTheDocument();
    expect(screen.getByText(/Siguientes acciones/i)).toBeInTheDocument();
    expect(screen.getByText(/Actividad reciente/i)).toBeInTheDocument();
  });

  it('shows connected Google status from the auth API', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => ({
          configured: true,
          connected: true,
          email: 'germanvelezh@gmail.com',
          name: 'German Velez',
          picture: null,
          allowedGoogleEmail: 'germanvelezh@gmail.com'
        })
      }))
    );

    render(<App />);

    expect((await screen.findAllByText('Google conectado')).length).toBeGreaterThan(0);
    expect(screen.getAllByText('germanvelezh@gmail.com').length).toBeGreaterThan(0);
    expect(screen.queryByText('Google no conectado')).not.toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /Reconectar Google/i }).length).toBeGreaterThan(0);
  });

  it('refreshes Google status when initialization requires reconnecting Google', async () => {
    const user = userEvent.setup();
    let authStatusCalls = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/auth/status') {
        authStatusCalls += 1;

        return {
          ok: true,
          json: async () =>
            authStatusCalls === 1
              ? {
                  configured: true,
                  connected: true,
                  email: 'germanvelezh@gmail.com',
                  name: 'German Velez',
                  picture: null,
                  allowedGoogleEmail: 'germanvelezh@gmail.com'
                }
              : disconnectedStatus
        };
      }

      if (url === '/api/setup/initialize') {
        expect(init).toMatchObject({
          credentials: 'include',
          method: 'POST'
        });

        return {
          ok: false,
          json: async () => ({
            error: 'google_reauth_required',
            message:
              'La sesión de Google expiró o fue revocada. Reconecta Google y vuelve a inicializar el sistema.'
          })
        };
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/settings');

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Google conectado' })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /Inicializar sistema/i })[0] as HTMLElement);

    expect(await screen.findByText(/La sesión de Google expiró/i)).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Google no conectado' })).toBeInTheDocument();
    expect(authStatusCalls).toBe(2);
  });

  it('opens polished quick-create options from the global button', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect((await screen.findAllByText('Google no conectado')).length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: /Crear rapido/i }));

    expect(screen.getByRole('dialog', { name: /Crear rapido/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nueva idea/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nuevo cliente/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nuevo proyecto/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nueva tarea/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nuevo entrenamiento/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nueva oportunidad/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nueva factura/i })).toBeInTheDocument();
    expect(screen.getByText(/Captura en segundos/i)).toBeInTheDocument();
    expect(screen.getByText(/Quedará listo para conectarse a Google Workspace/i)).toBeInTheDocument();
  });

  it('initializes Google Workspace from settings', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/auth/status') {
        return {
          ok: true,
          json: async () => ({
            configured: true,
            connected: true,
            email: 'germanvelezh@gmail.com',
            name: 'German Velez',
            picture: null,
            allowedGoogleEmail: 'germanvelezh@gmail.com'
          })
        };
      }

      if (url === '/api/dashboard') {
        return {
          ok: true,
          json: async () => emptyDashboard
        };
      }

      if (url === '/api/setup/initialize') {
        expect(init).toMatchObject({
          credentials: 'include',
          method: 'POST'
        });

        return {
          ok: true,
          json: async () => ({
            initialized: true,
            rootFolderId: 'folder-1',
            rootFolderUrl: 'https://drive.google.com/drive/folders/folder-1',
            masterSheetId: 'sheet-1',
            masterSheetUrl: 'https://docs.google.com/spreadsheets/d/sheet-1/edit',
            internalClientId: 'CLI-20260623-A1B2',
            created: {
              rootFolder: true,
              masterSheet: true,
              internalClient: true
            },
            sheets: {
              createdSheets: ['Clientes'],
              headersWritten: ['Clientes'],
              renamedDefaultSheet: true
            }
          })
        };
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/settings');

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Google conectado' })).toBeInTheDocument();
    expect(screen.getByRole('list', { name: 'Progreso de configuración' })).toBeInTheDocument();
    expect(screen.getByText('Conecta Google')).toBeInTheDocument();
    expect(screen.getByText('Verifica y empieza')).toBeInTheDocument();
    const initializeButton = screen.getAllByRole('button', {
      name: /Inicializar sistema/i
    })[0];

    expect(initializeButton).toBeDefined();
    await user.click(initializeButton as HTMLElement);

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/setup/initialize',
      expect.objectContaining({
        credentials: 'include',
        method: 'POST'
      })
    );
    expect((await screen.findAllByText('Sistema inicializado')).length).toBeGreaterThan(0);
    expect(screen.getByText('Operativo')).toBeInTheDocument();
    expect(screen.getAllByText('sheet-1').length).toBeGreaterThan(0);
    expect(screen.getAllByText('folder-1').length).toBeGreaterThan(0);
  });

  it('loads and creates clients from the CRUD API', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/auth/status') {
        return {
          ok: true,
          json: async () => ({
            configured: true,
            connected: true,
            email: 'germanvelezh@gmail.com',
            name: 'German Velez',
            picture: null,
            allowedGoogleEmail: 'germanvelezh@gmail.com'
          })
        };
      }

      if (url === '/api/dashboard') {
        return {
          ok: true,
          json: async () => emptyDashboard
        };
      }

      if (url === '/api/clients') {
        if (init?.method === 'POST') {
          expect(init).toMatchObject({
            credentials: 'include',
            method: 'POST'
          });

          return {
            ok: true,
            json: async () => ({
              entity: 'clients',
              record: {
                cliente_id: 'CLI-2',
                estado: 'prospecto',
                nombre: 'Nova Labs',
                proxima_accion: 'Enviar brief'
              }
            })
          };
        }

        return {
          ok: true,
          json: async () => ({
            entity: 'clients',
            records: [
              {
                cliente_id: 'CLI-1',
                estado: 'activo',
                nombre: 'Acme SAS',
                proxima_accion: 'Enviar propuesta'
              }
            ]
          })
        };
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/clients');

    render(<App />);

    expect(await screen.findByText('Acme SAS')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Crear$/i }));
    await user.clear(screen.getByLabelText('Nombre'));
    await user.type(screen.getByLabelText('Nombre'), 'Nova Labs');
    await user.type(screen.getByLabelText('Próxima acción'), 'Enviar brief');
    await user.click(screen.getByRole('button', { name: /Guardar/i }));

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/clients',
      expect.objectContaining({
        credentials: 'include',
        method: 'POST'
      })
    );
    expect((await screen.findAllByText('Nova Labs')).length).toBeGreaterThan(0);
  });

  it('shows a connected 360 workspace for a selected client', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      if (url === '/api/auth/status') {
        return {
          ok: true,
          json: async () => ({
            configured: true,
            connected: true,
            email: 'germanvelezh@gmail.com',
            name: 'German Velez',
            picture: null,
            allowedGoogleEmail: 'germanvelezh@gmail.com'
          })
        };
      }

      if (url === '/api/clients') {
        return {
          ok: true,
          json: async () => ({
            entity: 'clients',
            records: [
              {
                cliente_id: 'CLI-1',
                email_principal: 'ops@acme.co',
                estado: 'activo',
                nombre: 'Acme SAS',
                notas: 'Cliente de implementación',
                proxima_accion: 'Enviar propuesta'
              }
            ]
          })
        };
      }

      if (url === '/api/projects') {
        return {
          ok: true,
          json: async () => ({
            entity: 'projects',
            records: [
              {
                cliente_id: 'CLI-1',
                estado: 'activo',
                proyecto_id: 'PRO-1',
                semaforo: 'amarillo',
                titulo: 'Implementación Acme'
              }
            ]
          })
        };
      }

      if (url === '/api/ideas') {
        return {
          ok: true,
          json: async () => ({
            entity: 'ideas',
            records: [
              {
                cliente_id: 'CLI-1',
                estado: 'priorizada',
                idea_id: 'IDE-1',
                titulo: 'Portal de autoservicio'
              }
            ]
          })
        };
      }

      if (url === '/api/opportunities') {
        return {
          ok: true,
          json: async () => ({
            entity: 'opportunities',
            records: [
              {
                cliente_id: 'CLI-1',
                estado: 'negociacion',
                oportunidad_id: 'OPP-1',
                titulo: 'Expansión soporte',
                valor_estimado: 12000000
              }
            ]
          })
        };
      }

      if (url === '/api/invoices') {
        return {
          ok: true,
          json: async () => ({
            entity: 'invoices',
            records: [
              {
                cliente_id: 'CLI-1',
                concepto: 'Factura kickoff',
                estado: 'por_facturar',
                factura_id: 'FAC-1',
                proyecto_id: 'PRO-1',
                valor: 3500000
              }
            ]
          })
        };
      }

      if (url === '/api/tasks') {
        return {
          ok: true,
          json: async () => ({
            entity: 'tasks',
            records: [
              {
                estado: 'en_progreso',
                prioridad: 'alta',
                proyecto_id: 'PRO-1',
                tarea_id: 'TAR-1',
                titulo: 'Preparar kickoff'
              }
            ]
          })
        };
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/clients/CLI-1');

    render(<App />);

    expect(await screen.findByText('Ficha 360 del cliente')).toBeInTheDocument();
    expect(screen.getByText('ops@acme.co')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Proyectos 1/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ideas 1/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Oportunidades 1/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Facturas 1/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Tareas 1/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Proyectos 1/i }));

    expect(screen.getByText('Implementación Acme')).toBeInTheDocument();
  });

  it('shows a Jira-style task board for a selected project', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      if (url === '/api/auth/status') {
        return {
          ok: true,
          json: async () => ({
            configured: true,
            connected: true,
            email: 'germanvelezh@gmail.com',
            name: 'German Velez',
            picture: null,
            allowedGoogleEmail: 'germanvelezh@gmail.com'
          })
        };
      }

      if (url === '/api/projects') {
        return {
          ok: true,
          json: async () => ({
            entity: 'projects',
            records: [
              {
                cliente_id: 'CLI-1',
                descripcion: 'Sistema ejecutivo',
                estado: 'activo',
                objetivo: 'Ordenar la operación del cliente',
                proxima_accion: 'Cerrar alcance',
                proyecto_id: 'PRO-1',
                responsable: 'Germán',
                semaforo: 'amarillo',
                titulo: 'Proyecto A'
              }
            ]
          })
        };
      }

      if (url === '/api/clients') {
        return {
          ok: true,
          json: async () => ({
            entity: 'clients',
            records: [{ cliente_id: 'CLI-1', estado: 'activo', nombre: 'Acme SAS' }]
          })
        };
      }

      if (url === '/api/tasks') {
        return {
          ok: true,
          json: async () => ({
            entity: 'tasks',
            records: [
              {
                estado: 'en_progreso',
                prioridad: 'alta',
                proyecto_id: 'PRO-1',
                tarea_id: 'TAR-1',
                titulo: 'Configurar tablero'
              },
              {
                estado: 'bloqueada',
                prioridad: 'critica',
                proyecto_id: 'PRO-1',
                tarea_id: 'TAR-2',
                titulo: 'Recibir accesos'
              }
            ]
          })
        };
      }

      if (url === '/api/ideas' || url === '/api/opportunities' || url === '/api/invoices') {
        return {
          ok: true,
          json: async () => ({
            entity: url.replace('/api/', ''),
            records: []
          })
        };
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/projects/PRO-1');

    render(<App />);

    expect(await screen.findByText('Gestión del proyecto')).toBeInTheDocument();
    expect((await screen.findAllByText('Acme SAS')).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: /Tablero de tareas/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'En progreso' })).toBeInTheDocument();
    expect(await screen.findByText('Configurar tablero')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Bloqueada' })).toBeInTheDocument();
    expect(await screen.findByText('Recibir accesos')).toBeInTheDocument();
  });

  it('lets projects select an active or prospect client instead of typing a client ID', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/auth/status') {
        return {
          ok: true,
          json: async () => ({
            configured: true,
            connected: true,
            email: 'germanvelezh@gmail.com',
            name: 'German Velez',
            picture: null,
            allowedGoogleEmail: 'germanvelezh@gmail.com'
          })
        };
      }

      if (url === '/api/projects') {
        if (init?.method === 'POST') {
          expect(JSON.parse(String(init.body))).toMatchObject({
            cliente_id: 'CLI-ACTIVE',
            titulo: 'Nuevo proyecto ejecutivo'
          });

          return {
            ok: true,
            json: async () => ({
              entity: 'projects',
              record: {
                cliente_id: 'CLI-ACTIVE',
                estado: 'planeado',
                proyecto_id: 'PRO-2',
                semaforo: 'verde',
                titulo: 'Nuevo proyecto ejecutivo'
              }
            })
          };
        }

        return {
          ok: true,
          json: async () => ({
            entity: 'projects',
            records: []
          })
        };
      }

      if (url === '/api/clients') {
        return {
          ok: true,
          json: async () => ({
            entity: 'clients',
            records: [
              { cliente_id: 'CLI-ACTIVE', estado: 'activo', nombre: 'Acme SAS' },
              { cliente_id: 'CLI-PROSPECT', estado: 'prospecto', nombre: 'Nova Labs' },
              { cliente_id: 'CLI-INACTIVE', estado: 'inactivo', nombre: 'Dormant Co' }
            ]
          })
        };
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/projects');

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Proyectos' })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /^Crear$/i })[0] as HTMLElement);

    const clientSelect = await screen.findByRole('combobox', { name: 'Cliente' });

    expect(screen.queryByLabelText('Cliente ID')).not.toBeInTheDocument();
    expect(clientSelect).toHaveTextContent('Acme SAS');
    expect(clientSelect).toHaveTextContent('Nova Labs');
    expect(clientSelect).not.toHaveTextContent('Dormant Co');

    await user.selectOptions(clientSelect, 'CLI-ACTIVE');
    await user.type(screen.getByLabelText('Título'), 'Nuevo proyecto ejecutivo');
    await user.click(screen.getByRole('button', { name: /Guardar/i }));

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/projects',
      expect.objectContaining({
        credentials: 'include',
        method: 'POST'
      })
    );
    expect((await screen.findAllByText('Nuevo proyecto ejecutivo')).length).toBeGreaterThan(0);
  });

  it('uses client selectors in idea, opportunity and invoice forms', async () => {
    const cases = [
      {
        createTitle: 'Idea de expansión',
        entity: 'ideas',
        path: '/ideas',
        requiredField: 'Descripción',
        requiredValue: 'Validar nuevo servicio con cliente activo',
        titleField: 'Título'
      },
      {
        createTitle: 'Oportunidad consultoría',
        entity: 'opportunities',
        path: '/opportunities',
        titleField: 'Título'
      },
      {
        createTitle: 'Factura implementación',
        entity: 'invoices',
        path: '/invoices',
        requiredField: 'Valor',
        requiredValue: '2500000',
        titleField: 'Concepto'
      }
    ];

    for (const item of cases) {
      const user = userEvent.setup();
      const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input);

        if (url === '/api/auth/status') {
          return {
            ok: true,
            json: async () => ({
              configured: true,
              connected: true,
              email: 'germanvelezh@gmail.com',
              name: 'German Velez',
              picture: null,
              allowedGoogleEmail: 'germanvelezh@gmail.com'
            })
          };
        }

        if (url === `/api/${item.entity}`) {
          if (init?.method === 'POST') {
            expect(JSON.parse(String(init.body))).toMatchObject({
              cliente_id: 'CLI-ACTIVE'
            });

            return {
              ok: true,
              json: async () => ({
                entity: item.entity,
                record: {
                  cliente_id: 'CLI-ACTIVE',
                  concepto: item.createTitle,
                  estado: item.entity === 'invoices' ? 'por_facturar' : 'capturada',
                  factura_id: 'FAC-2',
                  idea_id: 'IDE-2',
                  oportunidad_id: 'OPP-2',
                  titulo: item.createTitle,
                  valor: item.requiredValue
                }
              })
            };
          }

          return {
            ok: true,
            json: async () => ({
              entity: item.entity,
              records: []
            })
          };
        }

        if (url === '/api/clients') {
          return {
            ok: true,
            json: async () => ({
              entity: 'clients',
              records: [
                { cliente_id: 'CLI-ACTIVE', estado: 'activo', nombre: 'Acme SAS' },
                { cliente_id: 'CLI-PROSPECT', estado: 'prospecto', nombre: 'Nova Labs' },
                { cliente_id: 'CLI-INACTIVE', estado: 'inactivo', nombre: 'Dormant Co' }
              ]
            })
          };
        }

        if (url === '/api/projects') {
          return {
            ok: true,
            json: async () => ({
              entity: 'projects',
              records: []
            })
          };
        }

        throw new Error(`Unexpected fetch URL: ${url}`);
      });
      vi.stubGlobal('fetch', fetchMock);
      window.history.pushState({}, '', item.path);

      const { unmount } = render(<App />);
      const headingName =
        item.entity === 'invoices'
          ? 'Facturas'
          : item.entity === 'ideas'
            ? 'Ideas'
            : 'Oportunidades';

      await screen.findByRole('heading', { name: headingName });
      await user.click(screen.getAllByRole('button', { name: /^Crear$/i })[0] as HTMLElement);

      const clientSelect = await screen.findByRole('combobox', { name: 'Cliente' });

      expect(screen.queryByLabelText('Cliente ID')).not.toBeInTheDocument();
      expect(clientSelect).toHaveTextContent('Acme SAS');
      expect(clientSelect).toHaveTextContent('Nova Labs');
      expect(clientSelect).not.toHaveTextContent('Dormant Co');

      await user.selectOptions(clientSelect, 'CLI-ACTIVE');
      await user.type(screen.getByLabelText(item.titleField), item.createTitle);

      if (item.requiredField && item.requiredValue) {
        await user.type(screen.getByLabelText(item.requiredField), item.requiredValue);
      }

      await user.click(screen.getByRole('button', { name: /Guardar/i }));

      expect(fetchMock).toHaveBeenCalledWith(
        `/api/${item.entity}`,
        expect.objectContaining({
          credentials: 'include',
          method: 'POST'
        })
      );

      unmount();
      vi.unstubAllGlobals();
    }
  });

  it('lets tasks select an open project instead of typing a project ID', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/auth/status') {
        return {
          ok: true,
          json: async () => ({
            configured: true,
            connected: true,
            email: 'germanvelezh@gmail.com',
            name: 'German Velez',
            picture: null,
            allowedGoogleEmail: 'germanvelezh@gmail.com'
          })
        };
      }

      if (url === '/api/tasks') {
        if (init?.method === 'POST') {
          expect(JSON.parse(String(init.body))).toMatchObject({
            proyecto_id: 'PRO-ACTIVE',
            titulo: 'Preparar kickoff'
          });

          return {
            ok: true,
            json: async () => ({
              entity: 'tasks',
              record: {
                estado: 'pendiente',
                prioridad: 'media',
                proyecto_id: 'PRO-ACTIVE',
                tarea_id: 'TAR-2',
                titulo: 'Preparar kickoff'
              }
            })
          };
        }

        return {
          ok: true,
          json: async () => ({
            entity: 'tasks',
            records: []
          })
        };
      }

      if (url === '/api/projects') {
        return {
          ok: true,
          json: async () => ({
            entity: 'projects',
            records: [
              { estado: 'activo', proyecto_id: 'PRO-ACTIVE', titulo: 'Implementación Acme' },
              { estado: 'planeado', proyecto_id: 'PRO-PLANNED', titulo: 'Diagnóstico Nova' },
              { estado: 'cerrado', proyecto_id: 'PRO-CLOSED', titulo: 'Proyecto cerrado' }
            ]
          })
        };
      }

      if (url === '/api/clients') {
        return {
          ok: true,
          json: async () => ({ entity: 'clients', records: [] })
        };
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/tasks');

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Tareas' })).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /^Crear$/i })[0] as HTMLElement);

    const projectSelect = await screen.findByRole('combobox', { name: 'Proyecto' });

    expect(screen.queryByLabelText('Proyecto ID')).not.toBeInTheDocument();
    expect(projectSelect).toHaveTextContent('Implementación Acme');
    expect(projectSelect).toHaveTextContent('Diagnóstico Nova');
    expect(projectSelect).not.toHaveTextContent('Proyecto cerrado');

    await user.selectOptions(projectSelect, 'PRO-ACTIVE');
    await user.type(screen.getByLabelText('Título'), 'Preparar kickoff');
    await user.click(screen.getByRole('button', { name: /Guardar/i }));

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/tasks',
      expect.objectContaining({
        credentials: 'include',
        method: 'POST'
      })
    );
    const createdTaskRow = (await screen.findAllByText('Preparar kickoff'))
      .map((element) => element.closest('.entity-row'))
      .find(Boolean) as HTMLElement;

    expect(within(createdTaskRow).getByText('Implementación Acme')).toBeInTheDocument();
    expect(within(createdTaskRow).queryByText('PRO-ACTIVE')).not.toBeInTheDocument();
  });

  it('shows a single action list in a task workspace', async () => {
    const fetchMock = connectedEntityFetchMock({
      clients: [{ cliente_id: 'CLI-1', estado: 'activo', nombre: 'Acme' }],
      projects: [
        {
          cliente_id: 'CLI-1',
          estado: 'activo',
          proyecto_id: 'PRO-1',
          titulo: 'Implementación Acme'
        }
      ],
      tasks: [
        {
          checklist: '',
          estado: 'pendiente',
          prioridad: 'media',
          proyecto_id: 'PRO-1',
          tarea_id: 'TAR-1',
          titulo: 'Preparar kickoff'
        }
      ]
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/tasks/TAR-1');

    render(<App />);

    expect(await screen.findByText('Detalle conectado')).toBeInTheDocument();
    expect(screen.getByLabelText('Acciones de la tarea')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { name: 'Acciones' })).toHaveLength(1);
    expect(
      fetchMock.mock.calls.some(([input]) => String(input).startsWith('/api/actions'))
    ).toBe(false);
  });

  it('filters tasks by derived client, project, priority and due date', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      connectedEntityFetchMock({
        clients: [
          { cliente_id: 'CLI-A', estado: 'activo', nombre: 'Acme' },
          { cliente_id: 'CLI-B', estado: 'activo', nombre: 'Beta' }
        ],
        projects: [
          { cliente_id: 'CLI-A', estado: 'activo', proyecto_id: 'PRO-A1', titulo: 'Portal Acme' },
          { cliente_id: 'CLI-A', estado: 'activo', proyecto_id: 'PRO-A2', titulo: 'Datos Acme' },
          { cliente_id: 'CLI-B', estado: 'activo', proyecto_id: 'PRO-B1', titulo: 'Portal Beta' }
        ],
        tasks: [
          {
            estado: 'pendiente',
            fecha_vencimiento: '2026-07-20',
            prioridad: 'alta',
            proyecto_id: 'PRO-A1',
            tarea_id: 'TAR-A1',
            titulo: 'Publicar portal Acme'
          },
          {
            estado: 'pendiente',
            fecha_vencimiento: '2026-08-01',
            prioridad: 'media',
            proyecto_id: 'PRO-A2',
            tarea_id: 'TAR-A2',
            titulo: 'Limpiar datos Acme'
          },
          {
            estado: 'pendiente',
            fecha_vencimiento: '2026-07-18',
            prioridad: 'alta',
            proyecto_id: 'PRO-B1',
            tarea_id: 'TAR-B1',
            titulo: 'Publicar portal Beta'
          }
        ]
      })
    );
    window.history.pushState({}, '', '/tasks');

    render(<App />);

    await user.click(await screen.findByRole('button', { name: /^Filtros$/i }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Cliente' }), 'CLI-A');

    expect(screen.getAllByText('Publicar portal Acme').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Limpiar datos Acme').length).toBeGreaterThan(0);
    expect(screen.queryByText('Publicar portal Beta')).not.toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Proyecto' }), 'PRO-A1');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Prioridad' }), 'alta');
    fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '2026-07-19' } });
    fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '2026-07-21' } });

    expect(screen.getAllByText('Publicar portal Acme').length).toBeGreaterThan(0);
    expect(screen.queryByText('Limpiar datos Acme')).not.toBeInTheDocument();
  });

  it('filters projects by client, type and execution dates', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      connectedEntityFetchMock({
        clients: [
          { cliente_id: 'CLI-A', estado: 'activo', nombre: 'Acme' },
          { cliente_id: 'CLI-B', estado: 'activo', nombre: 'Beta' }
        ],
        projects: [
          {
            cliente_id: 'CLI-A',
            estado: 'activo',
            fecha_fin_estimada: '2026-07-30',
            fecha_inicio: '2026-07-01',
            proyecto_id: 'PRO-A',
            tipo: 'cliente',
            titulo: 'Proyecto Acme'
          },
          {
            cliente_id: 'CLI-B',
            estado: 'activo',
            fecha_fin_estimada: '2026-09-30',
            fecha_inicio: '2026-08-01',
            proyecto_id: 'PRO-B',
            tipo: 'interno',
            titulo: 'Proyecto Beta'
          }
        ]
      })
    );
    window.history.pushState({}, '', '/projects');

    render(<App />);

    await user.click(await screen.findByRole('button', { name: /^Filtros$/i }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Cliente' }), 'CLI-A');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Tipo' }), 'cliente');
    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Fecha a filtrar' }),
      'fecha_fin_estimada'
    );
    fireEvent.change(screen.getByLabelText('Desde'), { target: { value: '2026-07-01' } });
    fireEvent.change(screen.getByLabelText('Hasta'), { target: { value: '2026-07-31' } });

    expect(screen.getAllByText('Proyecto Acme').length).toBeGreaterThan(0);
    expect(screen.queryByText('Proyecto Beta')).not.toBeInTheDocument();
  });

  it('loads the executive dashboard from the dashboard API', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      if (url === '/api/auth/status') {
        return {
          ok: true,
          json: async () => ({
            configured: true,
            connected: true,
            email: 'germanvelezh@gmail.com',
            name: 'German Velez',
            picture: null,
            allowedGoogleEmail: 'germanvelezh@gmail.com'
          })
        };
      }

      if (url === '/api/dashboard') {
        return {
          ok: true,
          json: async () => ({
            ...emptyDashboard,
            metrics: {
              ...emptyDashboard.metrics,
              activeProjects: 2,
              billableInvoices: 1,
              billableInvoiceValue: 700,
              criticalTasks: 1,
              funnelValue: 3000,
              openOpportunities: 2,
              overdueInvoices: 1,
              overdueInvoiceValue: 500,
              redProjects: 1,
              tasksThisWeek: 1
            },
            priorities: [
              {
                due: 'Vencida',
                id: 'TAR-1',
                module: 'Tarea',
                title: 'Llamar al cliente',
                tone: 'danger'
              }
            ],
            topProjects: [
              {
                deadline: '2026-06-29',
                id: 'PRO-2',
                progress: 45,
                state: 'activo',
                title: 'Proyecto rojo',
                traffic: 'rojo'
              }
            ],
            funnel: [
              {
                count: 1,
                stage: 'Nuevas',
                value: 1000,
                width: 50
              }
            ],
            invoiceBuckets: [
              {
                count: 1,
                label: 'Vencidas',
                percent: 42,
                tone: 'red',
                value: 500
              }
            ],
            missingNextActions: {
              count: 3,
              items: [
                {
                  id: 'CLI-1',
                  module: 'Cliente',
                  title: 'Acme SAS'
                }
              ]
            },
            recentActivity: [
              {
                activity: 'created',
                date: '2026-06-24T08:00:00.000Z',
                detail: 'created Clientes',
                module: 'Clientes'
              }
            ]
          })
        };
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect((await screen.findAllByText('Llamar al cliente')).length).toBeGreaterThan(0);
    expect(screen.getByText('Proyecto rojo')).toBeInTheDocument();
    expect(screen.getByText('45%')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Progreso 45%' })).toBeInTheDocument();
    expect(screen.getByText('Objetos sin próxima acción')).toBeInTheDocument();
    expect(screen.getByText('Acme SAS')).toBeInTheDocument();
    expect(screen.getAllByText('$ 3.000').length).toBeGreaterThan(0);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/dashboard',
      expect.objectContaining({ credentials: 'include' })
    );
  });

  it('runs workspace document actions from a project detail', async () => {
    const user = userEvent.setup();
    const project = {
      cliente_id: 'CLI-1',
      descripcion: 'Sistema ejecutivo',
      doc_brief_id: '',
      doc_brief_url: '',
      drive_folder_id: 'folder-project',
      drive_folder_url: 'https://drive.google.com/drive/folders/folder-project',
      estado: 'activo',
      proxima_accion: 'Cerrar alcance',
      proyecto_id: 'PRO-1',
      responsable: 'Germán',
      semaforo: 'amarillo',
      titulo: 'Proyecto A'
    };
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/auth/status') {
        return {
          ok: true,
          json: async () => ({
            configured: true,
            connected: true,
            email: 'germanvelezh@gmail.com',
            name: 'German Velez',
            picture: null,
            allowedGoogleEmail: 'germanvelezh@gmail.com'
          })
        };
      }

      if (url === '/api/dashboard') {
        return {
          ok: true,
          json: async () => emptyDashboard
        };
      }

      if (url === '/api/projects') {
        return {
          ok: true,
          json: async () => ({
            entity: 'projects',
            records: [project]
          })
        };
      }

      if (url === '/api/workspace') {
        expect(init).toMatchObject({
          credentials: 'include',
          method: 'POST'
        });
        expect(JSON.parse(String(init?.body))).toEqual({
          action: 'generate_project_brief',
          entity: 'projects',
          id: 'PRO-1'
        });

        return {
          ok: true,
          json: async () => ({
            action: 'generate_project_brief',
            document: {
              id: 'doc-1',
              name: 'Brief de proyecto - Proyecto A',
              url: 'https://docs.google.com/document/d/doc-1/edit'
            },
            record: {
              ...project,
              doc_brief_id: 'doc-1',
              doc_brief_url: 'https://docs.google.com/document/d/doc-1/edit'
            }
          })
        };
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/projects/PRO-1');

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Proyecto A' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Generar brief/i }));

    expect(await screen.findByRole('link', { name: /Brief Docs/i })).toHaveAttribute(
      'href',
      'https://docs.google.com/document/d/doc-1/edit'
    );
    expect(screen.getByText(/Documento generado/i)).toBeInTheDocument();
  });

  it('loads generated documents from the workspace API', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      if (url === '/api/auth/status') {
        return {
          ok: true,
          json: async () => ({
            configured: true,
            connected: true,
            email: 'germanvelezh@gmail.com',
            name: 'German Velez',
            picture: null,
            allowedGoogleEmail: 'germanvelezh@gmail.com'
          })
        };
      }

      if (url === '/api/workspace?view=documents') {
        return {
          ok: true,
          json: async () => ({
            documents: [
              {
                documento_id: 'DOC-1',
                entidad_tipo: 'projects',
                google_doc_url: 'https://docs.google.com/document/d/doc-1/edit',
                tipo: 'proyecto_brief',
                titulo: 'Brief de proyecto - Proyecto A'
              }
            ]
          })
        };
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/documents');

    render(<App />);

    expect(await screen.findByText('Brief de proyecto - Proyecto A')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Abrir documento/i })).toHaveAttribute(
      'href',
      'https://docs.google.com/document/d/doc-1/edit'
    );
  });

  it('generates a weekly report from automations', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/auth/status') {
        return {
          ok: true,
          json: async () => ({
            configured: true,
            connected: true,
            email: 'germanvelezh@gmail.com',
            name: 'German Velez',
            picture: null,
            allowedGoogleEmail: 'germanvelezh@gmail.com'
          })
        };
      }

      if (url === '/api/workspace') {
        expect(JSON.parse(String(init?.body))).toEqual({
          action: 'generate_weekly_report'
        });

        return {
          ok: true,
          json: async () => ({
            action: 'generate_weekly_report',
            document: {
              id: 'doc-weekly',
              name: 'Reporte semanal - 2026-06-24',
              url: 'https://docs.google.com/document/d/doc-weekly/edit'
            }
          })
        };
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/automations');

    render(<App />);

    await user.click(await screen.findByRole('button', { name: /Generar reporte semanal/i }));

    expect(await screen.findByText(/Reporte semanal generado/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Abrir reporte/i })).toHaveAttribute(
      'href',
      'https://docs.google.com/document/d/doc-weekly/edit'
    );
  });

  it('runs phase 6 manual automations from the automations page', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/auth/status') {
        return {
          ok: true,
          json: async () => ({
            configured: true,
            connected: true,
            email: 'germanvelezh@gmail.com',
            name: 'German Velez',
            picture: null,
            allowedGoogleEmail: 'germanvelezh@gmail.com'
          })
        };
      }

      if (url === '/api/workspace') {
        expect(JSON.parse(String(init?.body))).toEqual({
          action: 'recalculate_idea_scores'
        });

        return {
          ok: true,
          json: async () => ({
            action: 'recalculate_idea_scores',
            items: [
              {
                id: 'IDE-1',
                score: 4.15,
                title: 'Growth engine'
              }
            ],
            summary: {
              scoredIdeas: 2,
              updatedIdeas: 1
            }
          })
        };
      }

      throw new Error(`Unexpected fetch URL: ${url}`);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/automations');

    render(<App />);

    expect(
      await screen.findByRole('button', { name: /Recalcular scores de ideas/i })
    ).toBeEnabled();
    expect(screen.getByRole('button', { name: /Detectar facturas vencidas/i })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: /Recalcular scores de ideas/i }));

    expect(await screen.findByText(/Scores de ideas recalculados/i)).toBeInTheDocument();
    expect(screen.getByText(/1 actualizadas/i)).toBeInTheDocument();
    expect(screen.getByText(/Growth engine/i)).toBeInTheDocument();
  });

  function connectedEntityFetchMock(overrides: Record<string, unknown[]> = {}) {
    return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? 'GET';

      if (url === '/api/auth/status') {
        return {
          ok: true,
          json: async () => ({
            configured: true,
            connected: true,
            email: 'germanvelezh@gmail.com',
            name: 'German Velez',
            picture: null,
            allowedGoogleEmail: 'germanvelezh@gmail.com'
          })
        };
      }

      if (url === '/api/dashboard') {
        return {
          ok: true,
          json: async () => emptyDashboard
        };
      }

      const entityMatch = url.match(/^\/api\/([a-z]+)(?:\?.*)?$/);

      if (entityMatch && method === 'GET') {
        const entity = entityMatch[1] as string;

        return {
          ok: true,
          json: async () => ({ entity, records: overrides[entity] ?? [] })
        };
      }

      throw new Error(`Unexpected fetch: ${method} ${url}`);
    });
  }

  it('creates from the quick-create modal by opening the entity form', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', connectedEntityFetchMock());

    render(<App />);

    expect((await screen.findAllByText('Google conectado')).length).toBeGreaterThan(0);
    await user.click(screen.getByRole('button', { name: /Crear rapido/i }));
    await user.click(screen.getByRole('button', { name: /Nueva idea/i }));

    expect(await screen.findByRole('button', { name: /Guardar/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/ideas');
    expect(window.location.search).toBe('');
    expect(screen.queryByRole('dialog', { name: /Crear rapido/i })).not.toBeInTheDocument();
  });

  it('creates from the dashboard shortcuts', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('fetch', connectedEntityFetchMock());

    render(<App />);

    expect(await screen.findByRole('heading', { name: /^Hoy$/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Cliente$/i }));

    expect(await screen.findByRole('button', { name: /Guardar/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/clients');
  });

  it('opens the command palette with the keyboard and runs a command', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      connectedEntityFetchMock({
        clients: [
          {
            cliente_id: 'CLI-1',
            nombre: 'Acme SAS',
            estado: 'activo'
          }
        ]
      })
    );

    render(<App />);

    expect((await screen.findAllByText('Google conectado')).length).toBeGreaterThan(0);
    fireEvent.keyDown(window, { key: 'k', metaKey: true });
    fireEvent.keyUp(window, { key: 'Meta' });

    const palette = await screen.findByRole('dialog', { name: /Buscador global/i });

    expect(palette).toBeInTheDocument();

    await user.type(within(palette).getByRole('searchbox'), 'Acme');

    const recordOption = await within(palette).findByRole('option', { name: /Acme SAS/i });

    await user.click(recordOption);

    expect(screen.queryByRole('dialog', { name: /Buscador global/i })).not.toBeInTheDocument();
    expect(window.location.pathname).toBe('/clients/CLI-1');
  });

  it('asks for confirmation before archiving a record', async () => {
    const user = userEvent.setup();
    let deleteCalls = 0;
    const baseMock = connectedEntityFetchMock({
      clients: [
        {
          cliente_id: 'CLI-1',
          nombre: 'Acme SAS',
          estado: 'activo'
        }
      ]
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method ?? 'GET';

      if (url === '/api/clients/CLI-1' && method === 'DELETE') {
        deleteCalls += 1;

        return {
          ok: true,
          json: async () => ({
            entity: 'clients',
            record: { cliente_id: 'CLI-1', nombre: 'Acme SAS', estado: 'inactivo' }
          })
        };
      }

      return baseMock(input, init);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/clients/CLI-1');

    render(<App />);

    const archiveButton = (await screen.findAllByRole('button', { name: /Archivar/i }))[0];

    await user.click(archiveButton as HTMLElement);

    const dialog = await screen.findByRole('alertdialog', { name: /Archivar cliente/i });

    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/archivado lógico/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Cancelar/i }));

    expect(deleteCalls).toBe(0);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();

    await user.click(archiveButton as HTMLElement);

    const confirmDialog = await screen.findByRole('alertdialog', { name: /Archivar cliente/i });

    await user.click(within(confirmDialog).getByRole('button', { name: /^Archivar$/i }));

    expect((await screen.findAllByText(/^Inactivo$/i)).length).toBeGreaterThan(0);
    expect(deleteCalls).toBe(1);
  });

  it('converts an idea into a project with confirmation and traceability', async () => {
    const user = userEvent.setup();
    const createdProject = {
      proyecto_id: 'PRO-9',
      titulo: 'Growth engine',
      estado: 'planeado',
      cliente_id: 'CLI-1',
      origen: 'idea',
      origen_id: 'IDE-1'
    };
    let conversionBody: Record<string, unknown> | null = null;
    const baseMock = connectedEntityFetchMock({
      ideas: [
        {
          idea_id: 'IDE-1',
          titulo: 'Growth engine',
          estado: 'capturada',
          cliente_id: 'CLI-1'
        }
      ],
      projects: [createdProject]
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/workspace' && init?.method === 'POST') {
        conversionBody = JSON.parse(String(init.body)) as Record<string, unknown>;

        return {
          ok: true,
          json: async () => ({
            action: 'convert_idea_to_project',
            record: {
              idea_id: 'IDE-1',
              titulo: 'Growth engine',
              estado: 'convertida_proyecto',
              cliente_id: 'CLI-1',
              proyecto_id: 'PRO-9'
            },
            created: { entity: 'projects', record: createdProject },
            relation: { relacion_id: 'REL-1' }
          })
        };
      }

      return baseMock(input, init);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/ideas/IDE-1');

    render(<App />);

    await user.click(await screen.findByRole('button', { name: /Convertir en proyecto/i }));

    const dialog = await screen.findByRole('alertdialog', { name: /Convertir idea en proyecto/i });

    expect(within(dialog).getByText(/trazabilidad de origen/i)).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /Convertir en proyecto/i }));

    expect(await screen.findByRole('heading', { name: /Proyectos/i })).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.queryByRole('alertdialog', { name: /Convertir idea en proyecto/i })
      ).not.toBeInTheDocument();
    });
    expect(window.location.pathname).toBe('/projects/PRO-9');
    expect(conversionBody).toMatchObject({
      action: 'convert_idea_to_project',
      entity: 'ideas',
      id: 'IDE-1'
    });
  });

  it('only connects genuinely related records in generic workspaces', async () => {
    vi.stubGlobal(
      'fetch',
      connectedEntityFetchMock({
        opportunities: [
          {
            oportunidad_id: 'OPP-1',
            titulo: 'Retainer Acme',
            estado: 'nueva',
            cliente_id: 'CLI-1'
          }
        ],
        ideas: [
          {
            idea_id: 'IDE-REL',
            titulo: 'Idea origen del retainer',
            estado: 'convertida_oportunidad',
            cliente_id: 'CLI-1',
            oportunidad_id: 'OPP-1'
          },
          {
            idea_id: 'IDE-OTRA',
            titulo: 'Idea ajena de otro cliente',
            estado: 'en_revision',
            cliente_id: 'CLI-9'
          }
        ]
      })
    );
    window.history.pushState({}, '', '/opportunities/OPP-1');

    render(<App />);

    expect(await screen.findByText('Idea origen del retainer')).toBeInTheDocument();
    expect(screen.queryByText('Idea ajena de otro cliente')).not.toBeInTheDocument();
  });

  it('creates an invoice linked to a project', async () => {
    const user = userEvent.setup();
    let createBody: Record<string, unknown> | null = null;
    const baseMock = connectedEntityFetchMock({
      clients: [{ cliente_id: 'CLI-1', estado: 'activo', nombre: 'Acme SAS' }],
      projects: [
        { cliente_id: 'CLI-1', estado: 'activo', proyecto_id: 'PRO-1', titulo: 'Proyecto Web' }
      ]
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/invoices' && init?.method === 'POST') {
        createBody = JSON.parse(String(init.body)) as Record<string, unknown>;

        return {
          ok: true,
          json: async () => ({
            entity: 'invoices',
            record: {
              factura_id: 'FAC-9',
              concepto: 'Anticipo web',
              cliente_id: 'CLI-1',
              proyecto_id: 'PRO-1',
              estado: 'por_facturar',
              valor: 100
            }
          })
        };
      }

      return baseMock(input, init);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/invoices?new=1');

    render(<App />);

    await user.type(await screen.findByLabelText(/Concepto/i), 'Anticipo web');
    await user.selectOptions(screen.getByLabelText(/^Cliente$/i), 'CLI-1');
    await user.selectOptions(screen.getByLabelText(/^Proyecto$/i), 'PRO-1');
    await user.type(screen.getByLabelText(/^Valor$/i), '100');
    await user.click(screen.getByRole('button', { name: /Guardar/i }));

    expect(await screen.findByText('FAC-9')).toBeInTheDocument();
    expect(createBody).toMatchObject({
      cliente_id: 'CLI-1',
      concepto: 'Anticipo web',
      proyecto_id: 'PRO-1'
    });
  });

  it('loads and creates needs from the CRUD API', async () => {
    const user = userEvent.setup();
    const baseMock = connectedEntityFetchMock({
      clients: [{ cliente_id: 'CLI-1', estado: 'activo', nombre: 'Acme SAS' }],
      needs: [
        {
          cliente_id: 'CLI-1',
          descripcion: 'Automatizar reportes',
          estado: 'nueva',
          necesidad_id: 'NEC-1'
        }
      ]
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/needs' && init?.method === 'POST') {
        expect(JSON.parse(String(init.body))).toMatchObject({
          descripcion: 'Necesitamos onboarding guiado',
          estado: 'nueva'
        });

        return {
          ok: true,
          json: async () => ({
            entity: 'needs',
            record: {
              cliente_id: 'CLI-1',
              descripcion: 'Necesitamos onboarding guiado',
              estado: 'nueva',
              necesidad_id: 'NEC-2'
            }
          })
        };
      }

      return baseMock(input, init);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/needs');

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Necesidades' })).toBeInTheDocument();
    expect(await screen.findByText('Automatizar reportes')).toBeInTheDocument();
    await user.click(screen.getAllByRole('button', { name: /^Crear$/i })[0] as HTMLElement);
    await user.type(screen.getByLabelText('Descripción'), 'Necesitamos onboarding guiado');
    await user.click(screen.getByRole('button', { name: /Guardar/i }));

    expect(fetchMock).toHaveBeenCalledWith(
      '/api/needs',
      expect.objectContaining({
        credentials: 'include',
        method: 'POST'
      })
    );
    expect((await screen.findAllByText('Necesitamos onboarding guiado')).length).toBeGreaterThan(0);
  });

  it('hides the archive action for payments', async () => {
    vi.stubGlobal(
      'fetch',
      connectedEntityFetchMock({
        payments: [
          {
            cliente_id: 'CLI-1',
            factura_id: 'FAC-1',
            fecha_pago: '2026-07-01',
            moneda: 'COP',
            pago_id: 'PAG-1',
            valor_pagado: 2500000
          }
        ]
      })
    );
    window.history.pushState({}, '', '/payments/PAG-1');

    render(<App />);

    expect(await screen.findByText('Detalle conectado')).toBeInTheDocument();
    expect(screen.getAllByText('PAG-1').length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /Archivar/i })).not.toBeInTheDocument();
  });

  it('shows contacts and needs in the client 360 workspace', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      connectedEntityFetchMock({
        clients: [{ cliente_id: 'CLI-1', estado: 'activo', nombre: 'Acme SAS' }],
        contacts: [
          { cargo: 'CTO', cliente_id: 'CLI-1', contacto_id: 'CON-1', nombre: 'Laura Gómez' }
        ],
        needs: [
          {
            cliente_id: 'CLI-1',
            descripcion: 'Automatizar reportes',
            estado: 'nueva',
            necesidad_id: 'NEC-1'
          }
        ]
      })
    );
    window.history.pushState({}, '', '/clients/CLI-1');

    render(<App />);

    expect(await screen.findByText('Ficha 360 del cliente')).toBeInTheDocument();

    const contactsButton = await screen.findByRole('button', { name: /Contactos 1/i });

    expect(await screen.findByRole('button', { name: /Necesidades 1/i })).toBeInTheDocument();

    await user.click(contactsButton);

    expect(await screen.findByText('Laura Gómez')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Necesidades 1/i }));

    expect(await screen.findByText('Automatizar reportes')).toBeInTheDocument();
  });

  it('converts a need into a task selecting the target project', async () => {
    const user = userEvent.setup();
    let conversionBody: Record<string, unknown> | null = null;
    const baseMock = connectedEntityFetchMock({
      needs: [
        {
          necesidad_id: 'NEC-1',
          descripcion: 'El cliente pide reportes semanales',
          estado: 'nueva',
          cliente_id: 'CLI-1'
        }
      ],
      projects: [
        { proyecto_id: 'PRO-1', titulo: 'Plataforma NovaTech', estado: 'activo', cliente_id: 'CLI-1' }
      ],
      tasks: [
        {
          tarea_id: 'TAR-9',
          titulo: 'El cliente pide reportes semanales',
          estado: 'pendiente',
          proyecto_id: 'PRO-1'
        }
      ]
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/workspace' && init?.method === 'POST') {
        conversionBody = JSON.parse(String(init.body)) as Record<string, unknown>;

        return {
          ok: true,
          json: async () => ({
            action: 'convert_need_to_task',
            record: {
              necesidad_id: 'NEC-1',
              descripcion: 'El cliente pide reportes semanales',
              estado: 'convertida_tarea',
              cliente_id: 'CLI-1'
            },
            created: {
              entity: 'tasks',
              record: {
                tarea_id: 'TAR-9',
                titulo: 'El cliente pide reportes semanales',
                estado: 'pendiente',
                proyecto_id: 'PRO-1'
              }
            },
            relation: { relacion_id: 'REL-2' }
          })
        };
      }

      return baseMock(input, init);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/needs/NEC-1');

    render(<App />);

    await user.click(await screen.findByRole('button', { name: /Convertir en tarea/i }));

    const dialog = await screen.findByRole('dialog', { name: /Convertir necesidad en tarea/i });

    await user.selectOptions(
      within(dialog).getByRole('combobox'),
      await within(dialog).findByRole('option', { name: /Plataforma NovaTech/i })
    );
    await user.click(within(dialog).getByRole('button', { name: /^Convertir en tarea$/i }));

    expect(await screen.findByRole('heading', { name: /Tareas/i })).toBeInTheDocument();
    expect(window.location.pathname).toBe('/tasks/TAR-9');
    expect(conversionBody).toMatchObject({
      action: 'convert_need_to_task',
      entity: 'needs',
      id: 'NEC-1',
      payload: { proyecto_id: 'PRO-1' }
    });
  });

  it('registers an inline payment from the invoice workspace', async () => {
    const user = userEvent.setup();
    let paymentBody: Record<string, unknown> | null = null;
    const baseMock = connectedEntityFetchMock({
      invoices: [
        {
          factura_id: 'FAC-1',
          concepto: 'Implementación fase 1',
          estado: 'facturada',
          cliente_id: 'CLI-1',
          valor: 1000
        }
      ]
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/payments' && init?.method === 'POST') {
        paymentBody = JSON.parse(String(init.body)) as Record<string, unknown>;

        return {
          ok: true,
          json: async () => ({
            entity: 'payments',
            record: { pago_id: 'PAG-1', ...paymentBody }
          })
        };
      }

      return baseMock(input, init);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/invoices/FAC-1');

    render(<App />);

    await user.click(await screen.findByRole('button', { name: /Pagos 0/i }));
    await user.type(await screen.findByLabelText(/Valor pagado/i), '500');
    await user.click(screen.getByRole('button', { name: /Registrar pago/i }));

    expect(await screen.findByText(/Esta factura todavía no tiene pagos registrados|PAG-1/i)).toBeInTheDocument();
    expect(paymentBody).toMatchObject({
      cliente_id: 'CLI-1',
      factura_id: 'FAC-1',
      valor_pagado: 500
    });
  });

  it('adds an inline milestone from the project workspace', async () => {
    const user = userEvent.setup();
    let milestoneBody: Record<string, unknown> | null = null;
    const baseMock = connectedEntityFetchMock({
      projects: [
        {
          proyecto_id: 'PRO-1',
          titulo: 'Plataforma NovaTech',
          estado: 'activo',
          cliente_id: 'CLI-1'
        }
      ]
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/milestones' && init?.method === 'POST') {
        milestoneBody = JSON.parse(String(init.body)) as Record<string, unknown>;

        return {
          ok: true,
          json: async () => ({
            entity: 'milestones',
            record: { hito_id: 'HIT-1', estado: 'pendiente', ...milestoneBody }
          })
        };
      }

      return baseMock(input, init);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/projects/PRO-1');

    render(<App />);

    await user.click(await screen.findByRole('button', { name: /Hitos 0/i }));
    await user.type(await screen.findByLabelText(/Título del hito/i), 'Entrega fase 1');
    await user.click(screen.getByRole('button', { name: /Agregar hito/i }));

    expect(milestoneBody).not.toBeNull();
    expect(milestoneBody).toMatchObject({
      proyecto_id: 'PRO-1',
      titulo: 'Entrega fase 1'
    });
  });

  it('creates proposals inside an opportunity and marks the opportunity as pending proposal', async () => {
    const user = userEvent.setup();
    let proposalBody: Record<string, unknown> | null = null;
    let opportunityPatch: Record<string, unknown> | null = null;
    const opportunity = {
      oportunidad_id: 'OPP-1',
      titulo: 'Expansión NovaTech',
      estado: 'calificada',
      cliente_id: 'CLI-1'
    };
    const baseMock = connectedEntityFetchMock({
      clients: [{ cliente_id: 'CLI-1', nombre: 'NovaTech', estado: 'activo' }],
      opportunities: [opportunity]
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/proposals' && init?.method === 'POST') {
        proposalBody = JSON.parse(String(init.body)) as Record<string, unknown>;

        return {
          ok: true,
          json: async () => ({
            entity: 'proposals',
            record: { propuesta_id: 'PROP-1', estado: 'borrador', ...proposalBody }
          })
        };
      }

      if (url === '/api/opportunities/OPP-1' && init?.method === 'PUT') {
        opportunityPatch = JSON.parse(String(init.body)) as Record<string, unknown>;

        return {
          ok: true,
          json: async () => ({
            entity: 'opportunities',
            record: { ...opportunity, ...opportunityPatch }
          })
        };
      }

      return baseMock(input, init);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/opportunities/OPP-1');

    render(<App />);

    await user.click(await screen.findByRole('button', { name: /Propuestas 0/i }));
    await user.type(screen.getByLabelText('Título de la propuesta'), 'Propuesta de expansión');
    await user.type(screen.getByLabelText('Precio'), '25000000');
    await user.click(screen.getByRole('button', { name: /^Crear propuesta$/i }));

    await waitFor(() => {
      expect(proposalBody).toMatchObject({
        cliente_id: 'CLI-1',
        oportunidad_id: 'OPP-1',
        precio: 25000000,
        titulo: 'Propuesta de expansión'
      });
      expect(opportunityPatch).toMatchObject({
        estado: 'propuesta_pendiente',
        propuesta_id: 'PROP-1'
      });
    });
  });

  it('completes a client task with one action from the connected task list', async () => {
    const user = userEvent.setup();
    let taskPatch: Record<string, unknown> | null = null;
    const task = {
      tarea_id: 'TAR-1',
      titulo: 'Confirmar reunión',
      estado: 'pendiente',
      proyecto_id: 'PRO-1'
    };
    const baseMock = connectedEntityFetchMock({
      clients: [{ cliente_id: 'CLI-1', nombre: 'NovaTech', estado: 'activo' }],
      projects: [
        {
          proyecto_id: 'PRO-1',
          titulo: 'Implementación CRM',
          estado: 'activo',
          cliente_id: 'CLI-1'
        }
      ],
      tasks: [task]
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/tasks/TAR-1' && init?.method === 'PUT') {
        taskPatch = JSON.parse(String(init.body)) as Record<string, unknown>;

        return {
          ok: true,
          json: async () => ({
            entity: 'tasks',
            record: { ...task, ...taskPatch }
          })
        };
      }

      return baseMock(input, init);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/clients/CLI-1');

    render(<App />);

    await user.click(await screen.findByRole('button', { name: /Tareas 1/i }));
    await user.click(screen.getByRole('button', { name: 'Completar Confirmar reunión' }));

    await waitFor(() => expect(taskPatch).toMatchObject({ estado: 'terminada' }));
  });

  it('shows module-specific copy in empty states', async () => {
    vi.stubGlobal('fetch', connectedEntityFetchMock());
    window.history.pushState({}, '', '/ideas');

    render(<App />);

    expect(await screen.findByText('Aún no hay ideas')).toBeInTheDocument();
    expect(
      screen.getByText(/Captura ideas para priorizarlas y convertirlas/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Crear idea/i })).toBeInTheDocument();
  });

  it('selects an investigation origin by record name instead of a technical ID', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      connectedEntityFetchMock({
        ideas: [{ idea_id: 'IDE-1', titulo: 'Idea Alpha', estado: 'capturada' }],
        projects: [{ proyecto_id: 'PRO-1', titulo: 'Proyecto Beta', estado: 'activo' }]
      })
    );
    window.history.pushState({}, '', '/research?new=1');

    render(<App />);

    expect(await screen.findByLabelText('¿Para qué se hace?')).toBeInTheDocument();
    expect(
      within(screen.getByLabelText('Registro de origen')).getByRole('option', {
        name: 'Idea Alpha'
      })
    ).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText('Tipo de origen'), 'proyecto');

    expect(
      within(screen.getByLabelText('Registro de origen')).getByRole('option', {
        name: 'Proyecto Beta'
      })
    ).toBeInTheDocument();
  });

  it('offers a training plan with objective, cost and target date', async () => {
    vi.stubGlobal('fetch', connectedEntityFetchMock());
    window.history.pushState({}, '', '/trainings?new=1');

    render(<App />);

    expect(await screen.findByRole('heading', { name: 'Entrenamientos' })).toBeInTheDocument();
    expect(screen.getByLabelText('¿Qué quiero aprender?')).toBeInTheDocument();
    expect(screen.getByLabelText('Costo')).toBeInTheDocument();
    expect(screen.getByLabelText('Fecha objetivo')).toBeInTheDocument();
  });

  it('moves a task between kanban columns with drag and drop', async () => {
    let taskPatch: Record<string, unknown> | null = null;
    const task = {
      tarea_id: 'TAR-1',
      titulo: 'Maqueta home',
      estado: 'pendiente',
      prioridad: 'media',
      proyecto_id: 'PRO-1'
    };
    const baseMock = connectedEntityFetchMock({
      projects: [
        {
          proyecto_id: 'PRO-1',
          titulo: 'Proyecto Web',
          estado: 'activo',
          cliente_id: 'CLI-1'
        }
      ],
      tasks: [task]
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/tasks/TAR-1' && init?.method === 'PUT') {
        taskPatch = JSON.parse(String(init.body)) as Record<string, unknown>;

        return {
          ok: true,
          json: async () => ({
            entity: 'tasks',
            record: { ...task, estado: 'en_progreso' }
          })
        };
      }

      return baseMock(input, init);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/projects/PRO-1');

    render(<App />);

    const card = (await screen.findByText('Maqueta home')).closest('article');
    const column = screen.getByRole('region', { name: 'Columna En progreso' });
    const dataTransfer = {
      data: {} as Record<string, string>,
      dropEffect: '',
      effectAllowed: '',
      getData(key: string) {
        return this.data[key] ?? '';
      },
      setData(key: string, value: string) {
        this.data[key] = value;
      }
    };

    fireEvent.dragStart(card as HTMLElement, { dataTransfer });
    fireEvent.dragOver(column, { dataTransfer });
    fireEvent.drop(column, { dataTransfer });

    expect(await screen.findByText('Gestión operativa por estado, prioridad y vencimiento. Arrastra para mover.')).toBeInTheDocument();
    expect(taskPatch).toMatchObject({ estado: 'en_progreso' });
  });

  it('moves a pipeline card between stages with drag and drop', async () => {
    const user = userEvent.setup();
    let stagePatch: Record<string, unknown> | null = null;
    const baseMock = connectedEntityFetchMock({
      clients: [{ cliente_id: 'CLI-1', nombre: 'Acme SAS', estado: 'activo' }],
      opportunities: [
        {
          oportunidad_id: 'OPP-1',
          titulo: 'Licencias FinData',
          estado: 'nueva',
          cliente_id: 'CLI-1',
          valor_estimado: 45000
        }
      ]
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/opportunities/OPP-1' && init?.method === 'PUT') {
        stagePatch = JSON.parse(String(init.body)) as Record<string, unknown>;

        return {
          ok: true,
          json: async () => ({
            entity: 'opportunities',
            record: {
              oportunidad_id: 'OPP-1',
              titulo: 'Licencias FinData',
              estado: 'calificada',
              cliente_id: 'CLI-1',
              valor_estimado: 45000
            }
          })
        };
      }

      return baseMock(input, init);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/opportunities');

    render(<App />);

    const viewToggle = await screen.findByRole('group', { name: /Modo de vista/i });

    await user.click(within(viewToggle).getByRole('button', { name: /^Pipeline$/i }));

    const card = (await screen.findByText('Licencias FinData')).closest('article');
    const column = screen.getByRole('listitem', { name: /Etapa Calificada/i });
    const dataTransfer = {
      data: {} as Record<string, string>,
      dropEffect: '',
      effectAllowed: '',
      getData(key: string) {
        return this.data[key] ?? '';
      },
      setData(key: string, value: string) {
        this.data[key] = value;
      }
    };

    fireEvent.dragStart(card as HTMLElement, { dataTransfer });
    fireEvent.dragOver(column, { dataTransfer });
    fireEvent.drop(column, { dataTransfer });

    expect(await screen.findByRole('list')).toBeInTheDocument();
    expect(stagePatch).toMatchObject({ estado: 'calificada' });
  });

  it('shows the opportunity pipeline and moves a card between stages', async () => {
    const user = userEvent.setup();
    let stagePatch: Record<string, unknown> | null = null;
    const baseMock = connectedEntityFetchMock({
      clients: [{ cliente_id: 'CLI-1', nombre: 'Acme SAS', estado: 'activo' }],
      opportunities: [
        {
          oportunidad_id: 'OPP-1',
          titulo: 'Licencias FinData',
          estado: 'nueva',
          cliente_id: 'CLI-1',
          valor_estimado: 45000
        },
        {
          oportunidad_id: 'OPP-2',
          titulo: 'Soporte NovaTech',
          estado: 'negociacion',
          cliente_id: 'CLI-1',
          valor_estimado: 18000
        }
      ]
    });
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);

      if (url === '/api/opportunities/OPP-1' && init?.method === 'PUT') {
        stagePatch = JSON.parse(String(init.body)) as Record<string, unknown>;

        return {
          ok: true,
          json: async () => ({
            entity: 'opportunities',
            record: {
              oportunidad_id: 'OPP-1',
              titulo: 'Licencias FinData',
              estado: 'calificada',
              cliente_id: 'CLI-1',
              valor_estimado: 45000
            }
          })
        };
      }

      return baseMock(input, init);
    });
    vi.stubGlobal('fetch', fetchMock);
    window.history.pushState({}, '', '/opportunities');

    render(<App />);

    const viewToggle = await screen.findByRole('group', { name: /Modo de vista/i });

    await user.click(within(viewToggle).getByRole('button', { name: /^Pipeline$/i }));

    expect(await screen.findByText('Licencias FinData')).toBeInTheDocument();
    expect(screen.getByRole('listitem', { name: /Etapa Negociacion/i })).toBeInTheDocument();

    const newColumn = screen.getByRole('listitem', { name: /Etapa Nueva/i });

    await user.selectOptions(
      within(newColumn).getByRole('combobox'),
      within(newColumn).getByRole('option', { name: 'Calificada' })
    );

    expect(stagePatch).toMatchObject({ estado: 'calificada' });
  });
});
