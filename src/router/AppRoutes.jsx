import { Route, Routes } from "react-router-dom";
import { MaintenancePage } from "../pages/MaintenancePage";

import LoginPage from "../pages/auth/LoginPage";

import Role1Dashboard from "../pages/1/dashboard/DashboardPage";
import Role1Categori from "../pages/1/categories/indexPage";
import Role1Locations from "../pages/1/locations/indexPage";
import Role1Items from "../pages/1/items/indexPage";
import Role1Inbound from "../pages/1/inbound/indexPage";
import Role1Exchange from "../pages/1/exchange-request/indexPage";
import Role1Invent from "../pages/1/inventory/indexPage";
import Role1Opname from "../pages/1/opname-session/indexPage";

import Role2Dashboard from "../pages/2/dashboard/DashboardPage";
import Role2Categori from "../pages/2/categories/indexPage";
import Role2Locations from "../pages/2/locations/indexPage";
import Role2Items from "../pages/2/items/indexPage";
import Role2Inbound from "../pages/2/inbound/indexPage";
import Role2Exchange from "../pages/2/exchange-request/indexPage";
import Role2Invent from "../pages/2/inventory/indexPage";
import Role2Opname from "../pages/2/opname-session/indexPage";

import Role3Dashboard from "../pages/3/dashboard/DashboardPage";
import Role3Inbound from "../pages/3/inbound/indexPage";
import Role3Exchange from "../pages/3/exchange-request/indexPage";
import Role3Invent from "../pages/3/inventory/indexPage";
import Role3Opname from "../pages/3/opname-session/indexPage";

import Role4Dashboard from "../pages/4/dashboard/DashboardPage";
import Role4Invent from "../pages/4/inventory/indexPage";
import Role4Opname from "../pages/4/opname-session/indexPage";

const AppRoutes = () => {
  const id_role = localStorage.getItem("id_role");
  const role = String(id_role || "");

  const routesByRole = {
    "1": [
      { path: "/1/dashboard", element: <Role1Dashboard /> },
      { path: "/1/categories", element: <Role1Categori /> },
      { path: "/1/locations", element: <Role1Locations /> },
      { path: "/1/items", element: <Role1Items /> },
      { path: "/1/inbound", element: <Role1Inbound /> },
      { path: "/1/exchange-request", element: <Role1Exchange /> },
      { path: "/1/inventories", element: <Role1Invent /> },
      { path: "/1/opname", element: <Role1Opname /> },
    ],
    "2": [
      { path: "/2/dashboard", element: <Role2Dashboard /> },
      { path: "/2/categories", element: <Role2Categori /> },
      { path: "/2/locations", element: <Role2Locations /> },
      { path: "/2/items", element: <Role2Items /> },
      { path: "/2/inbound", element: <Role2Inbound /> },
      { path: "/2/exchange-request", element: <Role2Exchange /> },
      { path: "/2/inventories", element: <Role2Invent /> },
      { path: "/2/opname", element: <Role2Opname /> },
    ],
    "3": [
      { path: "/3/dashboard", element: <Role3Dashboard /> },
      { path: "/3/inbound", element: <Role3Inbound /> },
      { path: "/3/exchange-request", element: <Role3Exchange /> },
      { path: "/3/inventories", element: <Role3Invent /> },
      { path: "/3/opname", element: <Role3Opname /> },
    ],
    "4": [
      { path: "/4/dashboard", element: <Role4Dashboard /> },
      { path: "/4/inventories", element: <Role4Invent /> },
      { path: "/4/opname", element: <Role4Opname /> },
    ],
  };

  const activeRoutes = routesByRole[role] || Object.values(routesByRole).flat();

  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      {activeRoutes.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      ))}
      <Route path="*" element={<MaintenancePage />} />
    </Routes>
  );
};
export default AppRoutes;
