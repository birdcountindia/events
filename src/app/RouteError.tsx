import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { ErrorState } from '@/components/ui/ErrorState';

/** Last-resort boundary for errors thrown while rendering a route. */
export function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Something unexpected happened.';
  return (
    <div className="mx-auto max-w-xl p-8">
      <ErrorState
        title="This page hit a snag"
        message={`${message} Reloading usually fixes it.`}
        onRetry={() => window.location.reload()}
      />
    </div>
  );
}
