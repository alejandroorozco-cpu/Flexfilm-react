import { lazy } from 'react';
import RegistroSearch from '../features/entradas/RegistroSearch.jsx';
import ConsultaSearch from '../features/consulta/ConsultaSearch.jsx';
import InventarioSearch from '../features/inventario/InventarioSearch.jsx';

// Fuente única de verdad de la navegación.
// Añadir módulo = 1 entrada aquí + su carpeta en features/. Nada más.
export const ROUTES = [
  { path: '/registro',   title: 'Registro de Entradas', icon: 'fa-edit',            section: 'Entradas',   Component: lazy(() => import('../features/entradas')),   Search: RegistroSearch },
  { path: '/consulta',   title: 'Consultar Historial',  icon: 'fa-search',          section: 'Entradas',   Component: lazy(() => import('../features/consulta')),   Search: ConsultaSearch },
  { path: '/stock',      title: 'Control de Stock',     icon: 'fa-boxes',           section: 'Inventario', Component: lazy(() => import('../features/inventario')), Search: InventarioSearch },
  { path: '/gin',        title: 'Pendientes GIN',       icon: 'fa-clock',           section: 'Gestión GIN', Component: lazy(() => import('../features/gin')),        Search: null },
  { path: '/responsiva', title: 'Carta Responsiva',     icon: 'fa-file-signature',  section: 'Gestion',    Component: lazy(() => import('../features/responsiva')), Search: null },
  { path: '/uniformes',  title: 'Entrega de Uniformes', icon: 'fa-tshirt',          section: 'Gestion',    Component: lazy(() => import('../features/uniformes')),  Search: null },
  { path: '/turno',      title: 'Cambio de Turno',      icon: 'fa-exchange-alt',    section: 'Gestion',    Component: lazy(() => import('../features/turno')),      Search: null }
];
export const byPath = (p) => ROUTES.find(r => r.path === p);