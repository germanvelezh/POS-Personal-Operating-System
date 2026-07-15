import { navItems } from './navigation';
import { FileSignature } from 'lucide-react';

export const pageRoutes = [
  ...navItems,
  {
    description: 'Propuestas comerciales vinculadas a oportunidades.',
    group: 'Comercial',
    icon: FileSignature,
    label: 'Propuestas',
    path: '/proposals'
  }
];
