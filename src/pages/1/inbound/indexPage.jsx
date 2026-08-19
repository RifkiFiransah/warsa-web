import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AddPage from "./addPage";
import DetailPage from "./detailPage";
import axios from "axios";
import DataTable from "react-data-table-component";
import { format } from "date-fns";
import { id } from "date-fns/locale";

const IndexPage = () => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");

  const [data, setData] = useState([]);
  const [detailId, setDetailId] = useState(null);
  const [currentView, setCurrentView] = useState("index");
  const [showFilters, setShowFilters] = useState(false);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);

  const [filters, setFilters] = useState({
    batch_number: "",
    supplier_name: "",
  });

  const [tempFilters, setTempFilters] = useState({
    ...filters,
  });

  const handleAddClick = () => setCurrentView("add");

  const handlePageChange = (item) => {
    setDetailId(item.id);
    setCurrentView("detail");
  };

  const handleBackClick = () => {
    setCurrentView("index");
    reloadTable();
  };

  const fetchInbounds = useCallback(
    async (page = 1, perPageLimit = 10, currentFilters = {}) => {
      try {
        setLoading(true);
        const response = await axios.post(
          `${API_BASE_URL}/inbound-batch/filtered`,
          {
            batch_number: currentFilters.batch_number,
            supplier_name: currentFilters.supplier_name,
            page,
            perPage: perPageLimit,
          },
          {
            headers: { Authorization: token },
          },
        );

        setData(response.data.data);
        setTotalRows(response.data.total);
        setCurrentPage(page);
      } catch (error) {
        console.error("Error fetching inbound batches:", error);

        if (error.response?.status === 404) {
          setData([]);
          setTotalRows(0);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      } finally {
        setLoading(false);
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const reloadTable = () => {
    fetchInbounds(currentPage, perPage, filters);
  };

  useEffect(() => {
    fetchInbounds(1, perPage, filters);
  }, [fetchInbounds, perPage, filters]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);
    fetchInbounds(1, perPage, tempFilters);
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setTempFilters((prev) => ({ ...prev, [id]: value }));
  };

  const columns = [
    {
      name: "No",
      width: "70px",
      cell: (row, index) => (currentPage - 1) * perPage + index + 1,
    },
    {
      name: "Nomor Batch",
      selector: (row) => row.batch_number,
      nowrap: true,
      sortable: true,
      style: { fontWeight: "bold" },
    },
    {
      name: "Supplier",
      selector: (row) => row.supplier_name,
      nowrap: true,
      sortable: true,
    },
    {
      name: "Tanggal Masuk",
      selector: (row) => row.created_at,
      cell: (row) =>
        row.created_at
          ? format(new Date(row.created_at), "dd MMM yyyy HH:mm", {
              locale: id,
            })
          : "-",
      nowrap: true,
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
        <>
          <div className="row">
            <div className="col-lg-12">
              <div className="mb-3">
                <div className="divider text-start fw-bold">
                  <div className="divider-text">
                    <span className="menu-header-text fs-6">
                      Transaksi Barang Masuk (Inbound)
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
                  onClick={() => handleAddClick()}
                >
                  disini
                </button>{" "}
                untuk membuat dokumen penerimaan barang baru.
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
              <>
                <div className="col-lg-12 mb-3">
                  <div className="row">
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-2">
                      <label htmlFor="batch_number" className="form-label">
                        Nomor Batch / Dokumen
                      </label>
                      <input
                        id="batch_number"
                        type="text"
                        className="form-control"
                        placeholder="Cari nomor batch..."
                        onChange={handleChange}
                        value={tempFilters.batch_number}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-2">
                      <label htmlFor="supplier_name" className="form-label">
                        Nama Supplier
                      </label>
                      <input
                        id="supplier_name"
                        type="text"
                        className="form-control"
                        placeholder="Cari supplier..."
                        onChange={handleChange}
                        value={tempFilters.supplier_name}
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
              </>
            )}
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
                onRowClicked={(row) => handlePageChange(row)}
                onChangePage={(page) => fetchInbounds(page, perPage, filters)}
                onChangeRowsPerPage={(newPerPage, page) => {
                  setPerPage(newPerPage);
                  fetchInbounds(page, newPerPage, filters);
                }}
                progressComponent={
                  <div className="py-3 text-center w-100 text-muted">
                    Memuat data...
                  </div>
                }
              />
            </div>
          </div>
        </>
      )}
      {currentView === "detail" && (
        <DetailPage detailId={detailId} handleBackClick={handleBackClick} />
      )}
      {currentView === "add" && (
        <AddPage
          handlePageChange={handlePageChange}
          handleBackClick={handleBackClick}
        />
      )}
    </div>
  );
};

export default IndexPage;
