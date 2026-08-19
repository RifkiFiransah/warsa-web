import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import DataTable from "react-data-table-component";
import Swal from "sweetalert2";
import DetailPage from "./detailPage";

const IndexPage = () => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const [data, setData] = useState([]);
  const [currentView, setCurrentView] = useState("index");
  const [detailId, setDetailId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  const [filters, setFilters] = useState({
    name: "",
  });

  const [tempFilters, setTempFilters] = useState({
    ...filters,
  });

  const fetchInventory = useCallback(
    async (currentFilters = {}) => {
      try {
        setLoading(true);
        // Menggunakan method GET dan mem-passing filter via query params
        const response = await axios.get(
          `${API_BASE_URL}/item-unit/summary-condition`,
          {
            params: {
              item_name: currentFilters.name,
            },
            headers: { Authorization: token },
          },
        );

        setData(response.data.data || []);
      } catch (error) {
        console.error("Error fetching inventory:", error);
        if (error.response?.status === 404) {
          setData([]);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
        } else {
          Swal.fire({
            title: "Gagal",
            text: "Terjadi kesalahan saat memuat data inventory",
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
    fetchInventory(filters);
  }, [fetchInventory, filters]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);
    fetchInventory(tempFilters);
  };

  const handlePageChange = (row) => {
    // item_id didapatkan dari query backend summaryByCondition
    setDetailId(row.item_id);
    setCurrentView("detail");
  };

  const handleBackClick = () => {
    setCurrentView("index");
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setTempFilters((prev) => ({ ...prev, [id]: value }));
  };

  const columns = [
    {
      name: "No",
      width: "70px",
      // Karena menggunakan client-side pagination bawaan DataTable, cukup gunakan index datanya
      cell: (row, index) => index + 1,
    },
    {
      name: "Nama Barang",
      selector: (row) => row.item_name,
      wrap: true,
      sortable: true,
      style: { fontWeight: "bold" },
    },
    {
      name: "Total Baru",
      selector: (row) => row.total_baru,
      cell: (row) => (
        <span className="badge bg-label-success fs-6">
          {row.total_baru || 0}
        </span>
      ),
      center: true,
      sortable: true,
    },
    {
      name: "Total Bekas",
      selector: (row) => row.total_bekas,
      cell: (row) => (
        <span className="badge bg-label-warning fs-6">
          {row.total_bekas || 0}
        </span>
      ),
      center: true,
      sortable: true,
    },
    {
      name: "Total Scrap",
      selector: (row) => row.total_scrap,
      cell: (row) => (
        <span className="badge bg-label-danger fs-6">
          {row.total_scrap || 0}
        </span>
      ),
      center: true,
      sortable: true,
    },
    {
      name: "Total Keseluruhan",
      selector: (row) => row.total_all,
      cell: (row) => (
        <span className="badge bg-label-primary fs-6">
          {row.total_all || 0}
        </span>
      ),
      center: true,
      sortable: true,
    },
  ];

  const customStyles = {
    table: { style: { backgroundColor: "transparent" } },
    tableWrapper: { style: { backgroundColor: "transparent" } },
    responsiveWrapper: { style: { backgroundColor: "transparent" } },
    headRow: { style: { backgroundColor: "transparent" } },
    headCells: { style: { backgroundColor: "transparent" } },
    rows: {
      style: {
        backgroundColor: "transparent",
        cursor: "pointer",
        "&:hover": { backgroundColor: "rgba(255,255,255,0.05)" },
      },
    },
    cells: { style: { backgroundColor: "transparent" } },
    pagination: {
      style: {
        backgroundColor: "transparent",
        color: "inherit",
        borderTop: "none",
        minHeight: "56px",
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
                    Data Master Inventory
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-md-3 col-sm-12 mb-3">
            <label htmlFor="" className="form-label">
              FILTER PENCARIAN
            </label>
            <button
              className="btn btn-primary w-100"
              onClick={() => setShowFilters((prev) => !prev)}
            >
              {showFilters ? "SEMBUNYIKAN FILTER" : "TAMPILKAN FILTER"}
            </button>
          </div>

          {showFilters && (
            <div className="col-lg-12 mb-3">
              <div className="row">
                <div className="col-lg-3 col-md-4 col-sm-12 mb-2">
                  <label htmlFor="name" className="form-label">
                    Nama Barang
                  </label>
                  <input
                    id="name"
                    type="text"
                    className="form-control"
                    placeholder="Cari nama barang..."
                    onChange={handleChange}
                    value={tempFilters.name}
                  />
                </div>
                <div className="col-md-3 col-sm-12 mb-2">
                  <label htmlFor="" className="form-label">
                    Proses
                  </label>
                  <button
                    className="btn btn-primary w-100"
                    onClick={handleApplyFilter}
                  >
                    TAMPILKAN DATA
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="col-lg-12 mt-3">
            <DataTable
              columns={columns}
              data={data}
              pagination
              progressPending={loading}
              highlightOnHover
              pointerOnHover
              responsive
              customStyles={customStyles}
              onRowClicked={handlePageChange}
              progressComponent={
                <div className="py-3 text-center w-100 text-muted">
                  Memuat data...
                </div>
              }
            />
          </div>
        </div>
      )}

      {currentView === "detail" && (
        <DetailPage detailId={detailId} handleBackClick={handleBackClick} />
      )}
    </div>
  );
};

export default IndexPage;
