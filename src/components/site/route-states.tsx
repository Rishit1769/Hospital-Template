import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { cta } from "./cta";

export function RouteError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="container-x py-32 text-center">
      <h1 className="display-md text-navy">This page didn't load.</h1>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground">
        Something went wrong on our side. Please try again in a moment.
      </p>
      <button
        type="button"
        className={`${cta({ variant: "navy" })} mt-8`}
        onClick={() => {
          void router.invalidate();
          reset();
        }}
      >
        Try again
      </button>
    </div>
  );
}

export function RouteNotFound() {
  return (
    <div className="container-x py-32 text-center">
      <p className="eyebrow text-teal-deep">Page not found</p>
      <h1 className="display-md mt-4 text-navy">We couldn't find that page.</h1>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground">
        It may have moved, or the address may be mistyped.
      </p>
      <Link to="/" className={`${cta({ variant: "navy" })} mt-8`}>
        Back to the homepage
      </Link>
    </div>
  );
}
