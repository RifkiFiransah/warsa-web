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

const AppRoutes = () => {
  const id_role = localStorage.getItem("id_role");
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      {id_role == "1" && (
        <>
          <Route path="/1/dashboard" element={<Role1Dashboard />} />
          <Route path="/1/categories" element={<Role1Categori />} />
          <Route path="/1/locations" element={<Role1Locations />} />
          <Route path="/1/items" element={<Role1Items />} />
          <Route path="/1/inbound" element={<Role1Inbound />} />
          <Route path="/1/exchange-request" element={<Role1Exchange />} />
          <Route path="/1/inventories" element={<Role1Invent />} />
          <Route path="/1/opname" element={<Role1Opname />} />
        </>
      )}
      <Route path="*" element={<MaintenancePage />} />
    </Routes>
  );
};
export default AppRoutes;
