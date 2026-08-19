import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import AddPage from "./addPage";
import DetailPage from "./detailPage";
import axios from "axios";
import Select from "react-select";
import Swal from "sweetalert2";
import DataTable from "react-data-table-component";

const IndexPage = () => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [data, setData] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [perPage, setPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [detailId, setDetailId] = useState(null);
  const [currentView, setCurrentView] = useState("index");
  const [showFilters, setShowFilters] = useState(false);
  const [optionsVendor, setOptionsVendor] = useState([]);

  const optionsStatus = [
    { value: "Aktif", label: "Aktif" },
    { value: "Tidak Aktif", label: "Tidak Aktif" },
  ];

  const [filters, setFilters] = useState({
    id_role: [],
    id_vendor: [],
    nama_lengkap: "",
    status: [],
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

  const fetchVendor = useCallback(
    async (
      id = [],
      vendorName = "",
      penanggung_jawab = "",
      status = [],
      telpon = "",
    ) => {
      let loadingTimeout;
      let loadingShown = false;

      try {
        loadingTimeout = setTimeout(() => {
          loadingShown = true;
          Swal.fire({
            title: "Mohon tunggu...",
            text: "Sedang memproses data",
            allowOutsideClick: false,
            didOpen: () => Swal.showLoading(),
          });
        }, 1000);

        const response = await axios.post(
          `${API_BASE_URL}/vendor/filtered`,
          {
            id,
            vendor: vendorName,
            penanggung_jawab,
            status,
            telpon,
            paginate: false,
          },
          {
            headers: { Authorization: token },
          },
        );

        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();

        const options = response.data.data.map((item) => ({
          value: item.id,
          label: item.vendor,
        }));
        setOptionsVendor(options);
      } catch (error) {
        console.error("Error fetching all vendors:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();

        if (error.response?.status === 404) {
          setOptionsVendor([]);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchDriver = useCallback(
    async (
      page = 1,
      perPage = 10,
      {
        id = [],
        id_role = [6],
        id_vendor = [],
        nama_lengkap = "",
        status = [],
      } = {},
      paginate = true,
    ) => {
      try {
        setLoading(true);

        const response = await axios.post(
          `${API_BASE_URL}/driver/filtered`,
          {
            id,
            id_role,
            id_vendor,
            nama_lengkap,
            status,
            page,
            perPage,
            paginate,
          },
          {
            headers: { Authorization: token },
          },
        );

        setData(response.data.data);
        setTotalRows(response.data.total);
        setCurrentPage(page);
      } catch (error) {
        console.error("Error fetching driver:", error);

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
    fetchDriver(
      currentPage,
      perPage,
      {
        id: [],
        id_role: filters.id_role,
        id_vendor: filters.id_vendor,
        nama_lengkap: filters.nama_lengkap,
        status: filters.status,
      },
      true,
    );
  };

  useEffect(() => {
    fetchDriver(
      1,
      perPage,
      {
        id: [],
        id_role: filters.id_role,
        id_vendor: filters.id_vendor,
        nama_lengkap: filters.nama_lengkap,
        status: filters.status,
      },
      true,
    );
    fetchVendor([], "", "", [], "");
  }, [fetchDriver, fetchVendor, perPage, filters]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);

    fetchDriver(
      1,
      perPage,
      {
        id: [],
        id_role: tempFilters.id_role,
        id_vendor: tempFilters.id_vendor,
        nama_lengkap: tempFilters.nama_lengkap,
        status: tempFilters.status,
      },
      true,
    );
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
      name: "Vendor",
      selector: (row) => row.vendor,
      nowrap: true,
      sortable: true,
    },
    {
      name: "Nama Lengkap",
      selector: (row) => row.nama_lengkap,
      nowrap: true,
      sortable: true,
    },
    {
      name: "Telpon",
      selector: (row) => row.telpon,
      nowrap: true,
    },
    {
      name: "Status",
      selector: (row) => row.user_status ?? row.status,
      nowrap: true,
    },
  ];

  const customStyles = {
    table: {
      style: {
        backgroundColor: "transparent",
      },
    },
    tableWrapper: {
      style: {
        backgroundColor: "transparent",
      },
    },
    responsiveWrapper: {
      style: {
        backgroundColor: "transparent",
      },
    },
    headRow: {
      style: {
        backgroundColor: "transparent",
      },
    },
    headCells: {
      style: {
        backgroundColor: "transparent",
      },
    },
    rows: {
      style: {
        backgroundColor: "transparent",
        "&:hover": {
          backgroundColor: "rgba(255,255,255,0.05)",
        },
      },
    },
    cells: {
      style: {
        backgroundColor: "transparent",
      },
    },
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
        "&:hover": {
          backgroundColor: "rgba(255,255,255,0.1)",
        },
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
                    <span className="menu-header-text fs-6">Data Driver</span>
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
                untuk menambahkan data Driver.
              </div>
            </div>
            <div className="col-md-3 col-sm-12 mb-3">
              <label htmlFor="" className="form-label">
                FILTER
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
                <div className="col-lg-12">
                  <div className="row">
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_vendor" className="form-label">
                        Pilih Vendor Armada
                      </label>
                      <Select
                        options={optionsVendor}
                        value={optionsVendor.filter((opt) =>
                          tempFilters.id_vendor?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_vendor: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Vendor Armada"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="nama_lengkap" className="form-label">
                        Nama Driver
                      </label>
                      <input
                        id="nama_lengkap"
                        type="text"
                        value={tempFilters?.nama_lengkap}
                        className="form-control"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="status" className="form-label">
                        Status
                      </label>
                      <Select
                        options={optionsStatus}
                        value={optionsStatus.filter((opt) =>
                          tempFilters.status?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            status: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Status"
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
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
                onChangePage={(page) =>
                  fetchDriver(
                    page,
                    perPage,
                    {
                      id: [],
                      id_role: filters.id_role,
                      id_vendor: filters.id_vendor,
                      nama_lengkap: filters.nama_lengkap,
                      status: filters.status,
                    },
                    true,
                  )
                }
                onChangeRowsPerPage={(newPerPage, page) => {
                  setPerPage(newPerPage);

                  fetchDriver(
                    page,
                    newPerPage,
                    {
                      id: [],
                      id_role: filters.id_role,
                      id_vendor: filters.id_vendor,
                      nama_lengkap: filters.nama_lengkap,
                      status: filters.status,
                    },
                    true,
                  );
                }}
                progressComponent={
                  <div className="py-3 text-center w-100 text-muted">
                    Memuat data driver...
                  </div>
                }
              />
            </div>
          </div>
        </>
      )}
      {currentView === "detail" && (
        <DetailPage
          detailId={detailId}
          handlePageChange={handlePageChange}
          handleBackClick={handleBackClick}
        />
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
