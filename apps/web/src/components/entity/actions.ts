import {
  BriefcaseBusiness,
  FilePlus2,
  FlagTriangleRight,
  FolderPlus,
  Repeat2
} from 'lucide-react';

import { recordTitle } from '../../entities/meta';
import type { EntityKey, EntityRecord } from '../../services/entities';
import type { WorkspaceAction } from '../../services/workspace';

export type WorkspaceActionConfig = {
  action: WorkspaceAction;
  icon: typeof FilePlus2;
  label: string;
};

export function getWorkspaceActions(entity: EntityKey, record: EntityRecord): WorkspaceActionConfig[] {
  if (entity === 'clients') {
    return [
      {
        action: 'create_client_folder',
        icon: FolderPlus,
        label: record.drive_folder_url ? 'Actualizar carpeta Drive' : 'Crear carpeta Drive'
      }
    ];
  }

  if (entity === 'ideas') {
    return [
      {
        action: 'generate_idea_brief',
        icon: FilePlus2,
        label: 'Generar brief'
      }
    ];
  }

  if (entity === 'projects') {
    return [
      {
        action: 'create_project_structure',
        icon: FolderPlus,
        label: record.drive_folder_url ? 'Actualizar estructura Drive' : 'Crear estructura Drive'
      },
      {
        action: 'generate_project_brief',
        icon: FilePlus2,
        label: 'Generar brief'
      }
    ];
  }

  if (entity === 'invoices') {
    return [
      {
        action: 'generate_invoice',
        icon: FilePlus2,
        label: 'Generar factura'
      }
    ];
  }

  if (entity === 'research') {
    return [
      {
        action: 'generate_research_doc',
        icon: FilePlus2,
        label: 'Generar doc'
      }
    ];
  }

  if (entity === 'proposals') {
    return [
      {
        action: 'generate_proposal',
        icon: FilePlus2,
        label: record.doc_url ? 'Regenerar doc propuesta' : 'Generar doc propuesta'
      }
    ];
  }

  if (entity === 'contracts') {
    return [
      {
        action: 'generate_contract',
        icon: FilePlus2,
        label: record.doc_url ? 'Regenerar doc contrato' : 'Generar doc contrato'
      }
    ];
  }

  return [];
}

export type ConversionActionConfig = {
  action: WorkspaceAction;
  label: string;
  icon: typeof FilePlus2;
  kind: 'confirm' | 'close-project' | 'select-project';
  confirmTitle: string;
  confirmDescription: string;
  primary?: boolean;
};

const ideaClosedStates = ['convertida_proyecto', 'convertida_oportunidad', 'descartada', 'archivada'];
const needClosedStates = [
  'convertida_idea',
  'convertida_oportunidad',
  'convertida_tarea',
  'convertida_proyecto',
  'descartada'
];

export function getConversionActions(entity: EntityKey, record: EntityRecord): ConversionActionConfig[] {
  if (entity === 'ideas') {
    const status = String(record.estado ?? '').toLowerCase();

    if (ideaClosedStates.includes(status)) {
      return [];
    }

    const title = recordTitle(record, 'ideas');

    return [
      {
        action: 'convert_idea_to_project',
        confirmDescription: `Se creará un proyecto a partir de "${title}" con su cliente y trazabilidad de origen. La idea quedará como convertida.`,
        confirmTitle: 'Convertir idea en proyecto',
        icon: Repeat2,
        kind: 'confirm',
        label: 'Convertir en proyecto'
      },
      {
        action: 'convert_idea_to_opportunity',
        confirmDescription: `Se creará una oportunidad comercial a partir de "${title}" con su cliente y trazabilidad de origen. La idea quedará como convertida.`,
        confirmTitle: 'Convertir idea en oportunidad',
        icon: Repeat2,
        kind: 'confirm',
        label: 'Convertir en oportunidad'
      }
    ];
  }

  if (entity === 'needs') {
    const status = String(record.estado ?? '').toLowerCase();

    if (needClosedStates.includes(status)) {
      return [];
    }

    const title = recordTitle(record, 'needs');

    return [
      {
        action: 'convert_need_to_idea',
        confirmDescription: `Se creará una idea a partir de la necesidad "${title}" conservando cliente y trazabilidad. La necesidad quedará como convertida.`,
        confirmTitle: 'Convertir necesidad en idea',
        icon: Repeat2,
        kind: 'confirm',
        label: 'Convertir en idea'
      },
      {
        action: 'convert_need_to_opportunity',
        confirmDescription: `Se creará una oportunidad comercial a partir de "${title}" con su cliente y trazabilidad de origen.`,
        confirmTitle: 'Convertir necesidad en oportunidad',
        icon: Repeat2,
        kind: 'confirm',
        label: 'Convertir en oportunidad'
      },
      {
        action: 'convert_need_to_task',
        confirmDescription: `Elige el proyecto donde vivirá la tarea creada a partir de "${title}".`,
        confirmTitle: 'Convertir necesidad en tarea',
        icon: Repeat2,
        kind: 'select-project',
        label: 'Convertir en tarea'
      },
      {
        action: 'convert_need_to_project',
        confirmDescription: `Se creará un proyecto a partir de "${title}" con su cliente y trazabilidad de origen.`,
        confirmTitle: 'Convertir necesidad en proyecto',
        icon: Repeat2,
        kind: 'confirm',
        label: 'Convertir en proyecto'
      }
    ];
  }

  if (entity === 'opportunities') {
    const status = String(record.estado ?? '').toLowerCase();
    const hasProject = String(record.proyecto_id ?? '').trim().length > 0;

    if (status === 'ganada' && !hasProject) {
      return [
        {
          action: 'create_project_from_opportunity',
          confirmDescription: `Se creará el proyecto de entrega para "${recordTitle(record, 'opportunities')}" heredando cliente y modalidad de facturación.`,
          confirmTitle: 'Crear proyecto desde oportunidad',
          icon: BriefcaseBusiness,
          kind: 'confirm',
          label: 'Crear proyecto',
          primary: true
        }
      ];
    }

    return [];
  }

  if (entity === 'projects') {
    const status = String(record.estado ?? '').toLowerCase();

    if (status === 'cerrado' || status === 'cancelado') {
      return [];
    }

    return [
      {
        action: 'close_project',
        confirmDescription: '',
        confirmTitle: 'Cerrar proyecto',
        icon: FlagTriangleRight,
        kind: 'close-project',
        label: 'Cerrar proyecto'
      }
    ];
  }

  return [];
}
