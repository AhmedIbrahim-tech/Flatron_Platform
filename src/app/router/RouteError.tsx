import { isRouteErrorResponse, useRouteError } from "react-router-dom";
import { NotFoundPage } from "@/app/pages/NotFoundPage";
import { ErrorPanel } from "@/shared/components/error-state/ErrorPanel";

/** Only a real 404 is a missing page; anything else is reported as a failure. */
export function RouteError() {
  const error = useRouteError();

  return isRouteErrorResponse(error) && error.status === 404 ? (
    <NotFoundPage />
  ) : (
    <ErrorPanel error={error} />
  );
}
