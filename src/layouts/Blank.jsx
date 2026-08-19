import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";

export const Blank = ({ children }) => {
  const location = useLocation();

  const isAuthPage =
    location.pathname === "/" ||
    location.pathname.includes("login") ||
    location.pathname.includes("auth");

  useEffect(() => {
    if (isAuthPage) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }

    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isAuthPage]);

  const style = isAuthPage
    ? {
        minHeight: "100vh",
        backgroundImage: 'url("/assets/img/illustrations/loginbg.jpg")',
        backgroundSize: "cover",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
      }
    : {
        minHeight: "100vh",
        padding: "20px",
      };

  return <div style={style}>{children}</div>;
};
