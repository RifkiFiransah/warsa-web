import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import menuData from "../data/menuData.json";
import Swal from "sweetalert2";

const Sidebar = ({ userRole }) => {
  const location = useLocation();
  const path = location.pathname;
  const namaUser = localStorage.getItem("nama_lengkap") || "Profil Saya";

  const handleLogout = () => {
    Swal.fire({
      title: "Yakin ingin logout?",
      text: "Kamu akan keluar dari sistem.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, logout",
      cancelButtonText: "Batal",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.clear();
        window.location.href = "/";
      }
    });
  };

  const withRoleLink = (link) => {
    if (!link) return link;
    return link.replace(/^\/1(?=\/|$)/, `/${userRole}`);
  };

  const filteredMenu = menuData
    .map((section) => ({
      ...section,
      items: section.items
        .filter((item) => !item.roles || item.roles.includes(userRole))
        .map((item) => {
          const roleLink = withRoleLink(item.link);
          if (section.header === "Profile" && item.text === "Nama Lengkap") {
            return { ...item, link: roleLink, text: namaUser };
          }
          return { ...item, link: roleLink };
        }),
    }))
    .filter((section) => section.items.length > 0);

  return (
    <aside
      id="layout-menu"
      className="layout-menu menu-vertical menu bg-menu-theme"
      style={{
        overflowY: "auto",
        scrollbarWidth: "none", // Firefox
        msOverflowStyle: "none", // IE 10+
      }}
    >
      <div
        className="app-brand demo mt-4 mb-3"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "80px",
        }}
      >
        <NavLink to="/" className="app-brand-link">
          <img
            src="/assets/img/logos/logo.png"
            alt="logo"
            aria-label="logo image"
            style={{
              width: "200px",
              maxHeight: "80px",
              objectFit: "contain",
            }}
          />
        </NavLink>
      </div>

      <ul className="menu-inner py-1">
        {filteredMenu.map((section) => (
          <React.Fragment key={section.header}>
            {section.header && (
              <li className="menu-header small text-uppercase">
                <span className="menu-header-text">{section.header}</span>
              </li>
            )}
            {section.items.map((item) => {
              const isLogout = item.text.toLowerCase() === "logout";
              return (
                <li
                  key={item.text}
                  className={
                    path === item.link ? "menu-item active" : "menu-item"
                  }
                >
                  {isLogout ? (
                    <button
                      onClick={handleLogout}
                      className="menu-link border-0 bg-transparent w-100 text-start"
                      style={{ cursor: "pointer" }}
                    >
                      <i className={`menu-icon tf-icons ${item.icon}`}></i>
                      <div>{item.text}</div>
                    </button>
                  ) : (
                    <NavLink to={item.link} className="menu-link">
                      <i className={`menu-icon tf-icons ${item.icon}`}></i>
                      <div>{item.text}</div>
                    </NavLink>
                  )}
                </li>
              );
            })}
          </React.Fragment>
        ))}
      </ul>
    </aside>
  );
};

export default Sidebar;
