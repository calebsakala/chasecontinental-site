import { Link, useLocation } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import BrandStatusPage, { primaryAction, secondaryAction } from "@/components/BrandStatusPage";

const NotFound = () => {
  const location = useLocation();

  return (
    <>
      {/* The edge function already answers unknown paths with 404 + noindex;
          this covers client-side navigation to a dead link. */}
      <Helmet>
        <title>Page not found | Chase Continental</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      <BrandStatusPage
        code="404 · Page not found"
        title="This page isn't here."
        message={
          <p>
            <span className="break-all font-medium text-foreground">{location.pathname}</span> doesn't
            exist or has moved. Everything else is still running.
          </p>
        }
        actions={
          <>
            <Link to="/" className={primaryAction}>
              Go to the homepage
            </Link>
            <Link to="/resources" className={secondaryAction}>
              Browse resources
            </Link>
            <a href="mailto:charles@chasecontinental.com" className={secondaryAction}>
              Contact us
            </a>
          </>
        }
      />
    </>
  );
};

export default NotFound;
