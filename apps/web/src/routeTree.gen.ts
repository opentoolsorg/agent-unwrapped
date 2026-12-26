/* Manual stub until TanStack Router CLI runs in the P3-1 scaffold. */
import { Route as rootRoute } from './routes/__root.tsx';
import { Route as DashboardIndexRoute } from './routes/dashboard/index.tsx';
import { Route as DashboardWrappedIdRoute } from './routes/dashboard/$wrappedId.tsx';
import { Route as DashboardReportWrappedIdRoute } from './routes/dashboard/report.$wrappedId.tsx';

const rootRouteChildren = {
  DashboardIndexRoute,
  DashboardWrappedIdRoute,
  DashboardReportWrappedIdRoute,
};

export const routeTree = rootRoute._addFileChildren(rootRouteChildren);