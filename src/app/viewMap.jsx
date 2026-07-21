import { lazy } from 'react';
export const VIEW_MAP = {
  registro:   lazy(() => import('../features/entradas')),
  consulta:   lazy(() => import('../features/consulta')),
  inventario: lazy(() => import('../features/inventario')),
  gin:        lazy(() => import('../features/gin')),
  responsiva: lazy(() => import('../features/responsiva')),
  uniformes:  lazy(() => import('../features/uniformes')),
  turno:      lazy(() => import('../features/turno'))
};