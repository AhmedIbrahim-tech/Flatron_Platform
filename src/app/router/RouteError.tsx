import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { NotFoundPage } from "@/app/pages/NotFoundPage";
import { ErrorPanel } from "@/shared/components/error-state/ErrorPanel";

export function RouteError() {
  const error = useRouteError();

  return isRouteErrorResponse(error) && error.status === 404 ? (
    <NotFoundPage />
  ) : (
    <ErrorPanel error={error} />
  );
}
