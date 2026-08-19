import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import DataTable from "react-data-table-component";
import Swal from "sweetalert2";
import AddPage from "./addPage";
import DetailPage from "./detailPage";

const IndexPage = () => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const [data, setData] = useState([]);
  const [currentView, setCurrentView] = useState("index");
  const [detailId, setDetailId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const fetchSessions = useCallback(
    async (page = 1, perPageLimit = 10) => {
      try {
        setLoading(true);
        // Asumsi endpoint untuk menarik data sesi opname
        const response = await axios.post(
          `${API_BASE_URL}/opname-session/filtered`,
          { page, perPage: perPageLimit },
          { headers: { Authorization: token } },
        );

        setData(response.data.data || []);
        setTotalRows(response.data.total || 0);
        setCurrentPage(page);
      } catch (error) {
        console.error("Error fetching opname sessions:", error);
        if (error.response?.status === 404) {
          setData([]);
          setTotalRows(0);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
        } else {
          Swal.fire({
            title: "Gagal",
            text: "Terjadi kesalahan saat memuat data opname",
            icon: "error",
            timer: 2000,
            showConfirmButton: false,
          });
        }
      } finally {
        setLoading(false);
      }
    },
    [API_BASE_URL, token, navigate],
  );

  useEffect(() => {
    if (currentView === "index") {
      fetchSessions(1, perPage);
    }
  }, [fetchSessions, perPage, currentView]);

  const handlePageChange = (row) => {
    setDetailId(row.id);
    setCurrentView("detail");
  };

  const handleBackClick = () => {
    setCurrentView("index");
  };

  const columns = [
    {
      name: "No",
      width: "70px",
      cell: (row, index) => (currentPage - 1) * perPage + index + 1,
    },
    {
      name: "Judul Opname",
      selector: (row) => row.title,
      wrap: true,
      sortable: true,
      style: { fontWeight: "bold" },
    },
    {
      name: "Tanggal Mulai",
      selector: (row) => row.created_at,
      cell: (row) => new Date(row.created_at).toLocaleDateString("id-ID"),
      sortable: true,
    },
    {
      name: "Status",
      selector: (row) => row.status,
      cell: (row) => (
        <span
          className={`badge bg-label-${
            row.status === "OPEN" ? "success" : "secondary"
          }`}
        >
          {row.status}
        </span>
      ),
      sortable: true,
    },
  ];

  const customStyles = {
    table: { style: { backgroundColor: "transparent" } },
    headRow: { style: { backgroundColor: "transparent" } },
    rows: {
      style: {
        backgroundColor: "transparent",
        cursor: "pointer",
        "&:hover": { backgroundColor: "rgba(255,255,255,0.05)" },
      },
    },
    pagination: {
      style: {
        backgroundColor: "transparent",
        borderTop: "none",
      },
      pageButtonsStyle: {
        backgroundColor: "transparent",
        fill: "currentColor",
        "&:hover": { backgroundColor: "rgba(255,255,255,0.1)" },
      },
    },
  };

  return (
    <div>
      {currentView === "index" && (
        <div className="row">
          <div className="col-lg-12">
            <div className="mb-3">
              <div className="divider text-start fw-bold">
                <div className="divider-text">
                  <span className="menu-header-text fs-6">
                    Data Sesi Stock Opname
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-lg-12 mb-3">
            <div className="">
              Klik{" "}
              <button
                className="fw-bold btn btn-link p-0"
                onClick={() => setCurrentView("add")}
              >
                disini
              </button>{" "}
              untuk membuat Sesi Opname baru.
            </div>
          </div>

          <div className="col-lg-12 mt-3">
            <DataTable
              columns={columns}
              data={data}
              pagination
              paginationServer
              paginationTotalRows={totalRows}
              paginationPerPage={perPage}
              progressPending={loading}
              highlightOnHover
              pointerOnHover
              responsive
              customStyles={customStyles}
              onRowClicked={handlePageChange}
              onChangePage={(page) => fetchSessions(page, perPage)}
              onChangeRowsPerPage={(newPerPage, page) => {
                setPerPage(newPerPage);
                fetchSessions(page, newPerPage);
              }}
            />
          </div>
        </div>
      )}

      {currentView === "add" && <AddPage handleBackClick={handleBackClick} />}
      {currentView === "detail" && (
        <DetailPage detailId={detailId} handleBackClick={handleBackClick} />
      )}
    </div>
  );
};

export default IndexPage;
