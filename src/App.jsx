import { useEffect, useLayoutEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Layout from "./layouts/Layout";
import AppRoutes from "./router/AppRoutes";
import { Blank } from "./layouts/Blank";

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      localStorage.clear();

      // Kalau bukan di halaman login, paksa redirect
      if (location.pathname !== "/") {
        navigate("/", { replace: true });
      }
    }
  }, [location.pathname, navigate, token]);

  const isAuthPath =
    location.pathname === "/" ||
    location.pathname.includes("login") ||
    location.pathname.includes("auth");

  const isLayoutPath =
    location.pathname.startsWith("/1") ||
    location.pathname.startsWith("/2") ||
    location.pathname.startsWith("/3") ||
    location.pathname.startsWith("/4") ||
    location.pathname.startsWith("/8");

  const layoutNeeded = !isAuthPath && isLayoutPath;
  const lastLayoutNeeded = useRef(layoutNeeded);

  useLayoutEffect(() => {
    // When transitioning from a page with the layout to one without,
    // destroy the menu instance to remove its event listeners.
    if (lastLayoutNeeded.current && !layoutNeeded) {
      // This assumes the menu instance is available as `window.menu`
      // and has a `destroy` method, which is common for such template scripts.
      if (window.menu && typeof window.menu.destroy === "function") {
        try {
          window.menu.destroy();
        } catch (e) {
          console.error("Error destroying menu:", e);
        }
      }
    }
    lastLayoutNeeded.current = layoutNeeded;
  }, [layoutNeeded]);

  // const isLayoutPath =
  //   location.pathname.startsWith("/1") ||
  //   location.pathname.startsWith("/2") ||
  //   location.pathname.startsWith("/3") ||
  //   location.pathname.startsWith("/4") ||
  //   location.pathname.startsWith("/5");

  return (
    <>
      {isAuthPath || !isLayoutPath ? (
        <Blank>
          <AppRoutes />
        </Blank>
      ) : (
        <Layout>
          <AppRoutes />
        </Layout>
      )}
    </>
  );
}

export default App;
