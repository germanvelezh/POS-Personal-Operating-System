import {
  Banknote,
  BookOpenCheck,
  Bot,
  BriefcaseBusiness,
  CheckCheck,
  CircleAlert,
  Contact,
  FileText,
  FlaskConical,
  Gauge,
  GraduationCap,
  Lightbulb,
  ReceiptText,
  ScrollText,
  SearchCheck,
  Settings,
  SquareKanban,
  Trophy,
  UsersRound
} from 'lucide-react';

export type NavItem = {
  label: string;
  ariaLabel?: string;
  path: string;
  description: string;
  group: string;
  icon: typeof Gauge;
};

export const navItems: NavItem[] = [
  {
    label: 'Dashboard',
    path: '/',
    description: 'KPIs, alertas, prioridades y accesos rápidos.',
    group: 'Comando',
    icon: Gauge
  },
  {
    label: 'Clientes',
    path: '/clients',
    description: 'Clientes externos y cliente interno Germán / Startup Interna.',
    group: 'Base',
    icon: UsersRound
  },
  {
    label: 'Contactos',
    path: '/contacts',
    description: 'Personas de cada cliente con rol, influencia y relación.',
    group: 'Base',
    icon: Contact
  },
  {
    label: 'Ideas',
    path: '/ideas',
    description: 'Pipeline de ideas desde captura hasta conversión o descarte.',
    group: 'Descubrimiento',
    icon: Lightbulb
  },
  {
    label: 'Necesidades',
    path: '/needs',
    description: 'Dolores detectados antes de convertirse en ideas u oportunidades.',
    group: 'Descubrimiento',
    icon: CircleAlert
  },
  {
    label: 'Investigaciones',
    path: '/research',
    description: 'Investigaciones asociadas a ideas, clientes o proyectos.',
    group: 'Descubrimiento',
    icon: FlaskConical
  },
  {
    label: 'Validaciones',
    path: '/validations',
    description: 'Hipótesis validadas con método, resultado y decisión.',
    group: 'Descubrimiento',
    icon: CheckCheck
  },
  {
    label: 'Oportunidades',
    path: '/opportunities',
    description: 'Pipeline comercial, negociación y oportunidades ganadas.',
    group: 'Comercial',
    icon: BriefcaseBusiness
  },
  {
    label: 'Contratos',
    path: '/contracts',
    description: 'Contratos con vigencia, condiciones de pago y documentos.',
    group: 'Comercial',
    icon: ScrollText
  },
  {
    label: 'Proyectos',
    path: '/projects',
    description: 'Proyectos activos, planeados, bloqueados y cerrados.',
    group: 'Entrega',
    icon: SquareKanban
  },
  {
    label: 'Tareas',
    path: '/tasks',
    description: 'Pendientes por fecha, estado, prioridad y proyecto.',
    group: 'Entrega',
    icon: SearchCheck
  },
  {
    label: 'Facturas',
    path: '/invoices',
    description: 'Control documental de facturas y pagos.',
    group: 'Finanzas',
    icon: ReceiptText
  },
  {
    label: 'Pagos',
    path: '/payments',
    description: 'Pagos aplicados a facturas con soporte y método.',
    group: 'Finanzas',
    icon: Banknote
  },
  {
    label: 'Resultados',
    path: '/results',
    description: 'Resultados medidos por proyecto, cliente, idea u oportunidad.',
    group: 'Conocimiento',
    icon: Trophy
  },
  {
    label: 'Aprendizajes',
    path: '/learnings',
    description: 'Aprendizajes capturados desde proyectos, ideas y clientes.',
    group: 'Conocimiento',
    icon: GraduationCap
  },
  {
    label: 'Entrenamientos',
    path: '/trainings',
    description: 'Cursos, talleres y certificaciones por evaluar o tomar.',
    group: 'Conocimiento',
    icon: BookOpenCheck
  },
  {
    label: 'Documentos',
    path: '/documents',
    description: 'Briefs, investigaciones, facturas y reportes generados.',
    group: 'Sistema',
    icon: FileText
  },
  {
    label: 'Automatizaciones',
    path: '/automations',
    description: 'Acciones manuales para recalcular y generar reportes.',
    group: 'Sistema',
    icon: Bot
  },
  {
    label: 'Configuración',
    ariaLabel: 'Configuracion',
    path: '/settings',
    description: 'Conexión Google, Sheet maestro, Drive, templates y diagnóstico.',
    group: 'Sistema',
    icon: Settings
  }
];
