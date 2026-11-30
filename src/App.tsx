import "./App.css";
import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";
import "@mantine/dates/styles.css";
import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router";
import { AuthLayout, UserLayout, NotFound, ResetPassword, ProductConfiguration } from "./views/index";
import { ROUTES } from "./routing";
import { Role } from "./types";
import { useAuthContext } from "./lib/hooks/useAuthContext";
import { RouteConfig } from "./routing/types";
import { Branding, ServerSync, ProtectedRoute } from "./components";

function App() {
  const { isAuthenticated, user } = useAuthContext();
  const location = useLocation();
  const inConsole = location.pathname.startsWith("/user");
  const [accessibleRoutes, setAccessibleRoutes] = useState<RouteConfig[] | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      const routes = ROUTES.filter((route) => route.roles.includes(user?.role as Role));
      setAccessibleRoutes(routes as RouteConfig[]);
    }
  }, [isAuthenticated, user?.role])

  return (
    <>
      <Routes>
        {/* Product Configuration Route */}
        <Route path="/" element={<ProductConfiguration/>} />
        
        {/* Authentication Route */}
        <Route path="auth" element={<AuthLayout />} />
        <Route path="auth/reset-password/:token" element={<ResetPassword />} />

        {/* Authenticated Routes */}
        <Route path="user" element={
            <ProtectedRoute>
              <UserLayout />
            </ProtectedRoute>
          }>
          {accessibleRoutes?.map((route) => (
            <Route 
              key={route.path} 
              path={route.path.replace("/user/", "")} 
              element={route.element} 
            />
          ))}
        </Route>
        {/* Catch-all for 404s */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      {!inConsole && <Branding />}
      <ServerSync />
    </>
  );
}

export default App;
