import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AddPage from "./addPage";
import DetailPage from "./detailPage";
import axios from "axios";
import DataTable from "react-data-table-component";
import Select from "react-select";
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

  const optionsStatus = [
    { value: "PENDING", label: "PENDING" },
    { value: "IN_PROGRESS", label: "IN PROGRESS" },
    { value: "COMPLETED", label: "COMPLETED" },
  ];

  const [filters, setFilters] = useState({
    req_number: "",
    vehicle_id: "",
    status: null,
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

  const fetchRequests = useCallback(
    async (page = 1, perPageLimit = 10, currentFilters = {}) => {
      try {
        setLoading(true);
        const response = await axios.post(
          `${API_BASE_URL}/exchange-request/filtered`,
          {
            req_number: currentFilters.req_number,
            vehicle_id: currentFilters.vehicle_id,
            status: currentFilters.status,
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
        console.error("Error fetching requests:", error);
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
    fetchRequests(currentPage, perPage, filters);
  };

  useEffect(() => {
    fetchRequests(1, perPage, filters);
  }, [fetchRequests, perPage, filters]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);
    fetchRequests(1, perPage, tempFilters);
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
      name: "No. Request",
      selector: (row) => row.req_number,
      nowrap: true,
      sortable: true,
      style: { fontWeight: "bold" },
    },
    {
      name: "Nopol Kendaraan",
      selector: (row) => row.vehicle_id,
      nowrap: true,
      sortable: true,
    },
    {
      name: "Peminta (Mekanik/Supir)",
      selector: (row) => row.requester_name,
      nowrap: true,
      sortable: true,
    },
    {
      name: "Tanggal",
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
    {
      name: "Status",
      selector: (row) => row.status,
      cell: (row) => {
        if (row.status === "PENDING")
          return <span className="badge bg-label-warning">PENDING</span>;
        if (row.status === "IN_PROGRESS")
          return <span className="badge bg-label-info">IN PROGRESS</span>;
        if (row.status === "COMPLETED")
          return <span className="badge bg-label-success">COMPLETED</span>;
        return <span className="badge bg-label-secondary">{row.status}</span>;
      },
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
                      Permintaan Barang / Sparepart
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
                untuk membuat dokumen permintaan (SPK) baru.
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
                    <div className="col-lg-3 col-md-4 col-sm-12 mb-2">
                      <label htmlFor="req_number" className="form-label">
                        No. Request
                      </label>
                      <input
                        id="req_number"
                        type="text"
                        className="form-control text-uppercase"
                        placeholder="Cari no. request..."
                        onChange={handleChange}
                        value={tempFilters.req_number}
                      />
                    </div>
                    <div className="col-lg-3 col-md-4 col-sm-12 mb-2">
                      <label htmlFor="vehicle_id" className="form-label">
                        Nopol Kendaraan
                      </label>
                      <input
                        id="vehicle_id"
                        type="text"
                        className="form-control text-uppercase"
                        placeholder="Cari nopol..."
                        onChange={handleChange}
                        value={tempFilters.vehicle_id}
                      />
                    </div>
                    <div className="col-lg-3 col-md-4 col-sm-12 mb-2">
                      <label htmlFor="status" className="form-label">
                        Status
                      </label>
                      <Select
                        options={optionsStatus}
                        value={
                          optionsStatus.find(
                            (opt) => opt.value === tempFilters.status,
                          ) || null
                        }
                        onChange={(sel) =>
                          setTempFilters((prev) => ({
                            ...prev,
                            status: sel ? sel.value : null,
                          }))
                        }
                        isClearable
                        placeholder="Semua Status"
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
                onChangePage={(page) => fetchRequests(page, perPage, filters)}
                onChangeRowsPerPage={(newPerPage, page) => {
                  setPerPage(newPerPage);
                  fetchRequests(page, newPerPage, filters);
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
