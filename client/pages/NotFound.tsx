import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname,
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 via-background to-secondary-50">
      <div className="text-center max-w-md px-4">
        <div className="mb-8">
          <h1 className="text-8xl font-bold text-primary mb-2">404</h1>
          <p className="text-xl text-muted-foreground">Page not found</p>
        </div>

        <p className="text-lg text-foreground mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>

        <div className="flex flex-col gap-3">
          <Link
            to="/"
            className="bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary-600 transition-colors font-medium text-center"
          >
            Return to Home
          </Link>
          <Link
            to="/calendar"
            className="bg-secondary text-foreground px-6 py-3 rounded-lg hover:bg-secondary-600 transition-colors font-medium text-center"
          >
            Go to Calendar
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
