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
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [optionsSparepart, setOptionsSparepart] = useState([]);

  const optionsStatus = [
    { value: "Aktif", label: "AKTIF" },
    { value: "Tidak Aktif", label: "TIDAK AKTIF" },
  ];

  const [filters, setFilters] = useState({
    id_sparepart: [],
    id_kantor: [],
    merk: "",
    kode_sparepart: "",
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

  const fetchKantor = useCallback(
    async (id = [], kantorName = "", alamat = "", status = []) => {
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
          `${API_BASE_URL}/kantor/filtered`,
          {
            id,
            kantor: kantorName,
            alamat,
            status,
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
          label: item.kantor,
        }));

        setOptionsKantor(options);
      } catch (error) {
        console.error("Error fetching all kantor:", error);

        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();

        if (error.response?.status === 404) {
          setOptionsKantor([]);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
        } else {
          Swal.fire({
            title: "Gagal",
            text: "Terjadi kesalahan saat menampilkan data kantor",
            icon: "error",
            timer: 2000,
            showConfirmButton: false,
          });
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchSparepart = useCallback(
    async (id = [], sparepartName = "", status = []) => {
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
          `${API_BASE_URL}/sparepart/filtered`,
          {
            id,
            sparepart: sparepartName,
            status,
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
          label: item.sparepart,
        }));

        setOptionsSparepart(options);
      } catch (error) {
        console.error("Error fetching all sparepart:", error);

        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();

        if (error.response?.status === 404) {
          setOptionsSparepart([]);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
        } else {
          Swal.fire({
            title: "Gagal",
            text: "Terjadi kesalahan saat menampilkan data sparepart",
            icon: "error",
            timer: 2000,
            showConfirmButton: false,
          });
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchDetailSparepart = useCallback(
    async (
      page = 1,
      perPage = 10,
      {
        id = [],
        id_sparepart = [],
        id_kantor = [],
        merk = "",
        kode_sparepart = "",
        status = [],
      } = {},
      paginate = true,
    ) => {
      try {
        setLoading(true);

        const response = await axios.post(
          `${API_BASE_URL}/itemsparepart/filtered`,
          {
            id,
            id_sparepart,
            id_kantor,
            merk,
            kode_sparepart,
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
        console.error("Error fetching detail sparepart:", error);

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

  useEffect(() => {
    fetchDetailSparepart(1, perPage, {
      id: [],
      id_sparepart: filters.id_sparepart,
      id_kantor: filters.id_kantor,
      merk: filters.merk,
      kode_sparepart: filters.kode_sparepart,
      status: filters.status,
    });
    fetchKantor([], "", "", []);
    fetchSparepart([], "", []);
  }, [fetchDetailSparepart, fetchKantor, fetchSparepart, perPage, filters]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);

    fetchDetailSparepart(1, perPage, {
      id: [],
      id_sparepart: tempFilters.id_sparepart,
      id_kantor: tempFilters.id_kantor,
      merk: tempFilters.merk,
      kode_sparepart: tempFilters.kode_sparepart,
      status: tempFilters.status,
    });
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setTempFilters((prev) => ({ ...prev, [id]: value }));
  };

  const reloadTable = () => {
    fetchDetailSparepart(currentPage, perPage, {
      id: [],
      id_sparepart: filters.id_sparepart,
      id_kantor: filters.id_kantor,
      merk: filters.merk,
      kode_sparepart: filters.kode_sparepart,
      status: filters.status,
    });
  };

  const columns = [
    {
      name: "No",
      width: "70px",
      cell: (row, index) => (currentPage - 1) * perPage + index + 1,
    },
    {
      name: "Kode Sparepart",
      selector: (row) => row.kode_sparepart,
      sortable: true,
      nowrap: true,
    },
    {
      name: "Sparepart",
      selector: (row) => row.sparepart,
      sortable: true,
      nowrap: true,
    },
    {
      name: "Merk",
      selector: (row) => row.merk,
      sortable: true,
      nowrap: true,
    },
    {
      name: "Kantor",
      selector: (row) => row.kantor,
      sortable: true,
      nowrap: true,
    },
    {
      name: "Status",
      selector: (row) => row.status,
      sortable: true,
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
                    <span className="menu-header-text fs-6">
                      Data Sparepart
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
                untuk menambahkan data Sparepart.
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
                <div className="col-lg-12 mb-3">
                  <div className="row">
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_sparepart" className="form-label">
                        Pilih Jenis Sparepart
                      </label>
                      <Select
                        options={optionsSparepart}
                        value={optionsSparepart.filter((opt) =>
                          tempFilters.id_sparepart?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_sparepart: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Jenis Sparepart"
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_kantor" className="form-label">
                        Pilih Kantor
                      </label>
                      <Select
                        options={optionsKantor}
                        value={optionsKantor.filter((opt) =>
                          tempFilters.id_kantor?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_kantor: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Kantor"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="merk" className="form-label">
                        Merk
                      </label>
                      <input
                        id="merk"
                        type="text"
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="kode_sparepart" className="form-label">
                        Kode Sparepart
                      </label>
                      <input
                        id="kode_sparepart"
                        type="text"
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="status" className="form-label">
                        Status
                      </label>
                      <Select
                        id="status"
                        options={optionsStatus}
                        value={optionsStatus.filter((opt) =>
                          tempFilters.status.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            status: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        placeholder="Pilih Status"
                        isClearable
                        isMulti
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
                  fetchDetailSparepart(page, perPage, {
                    id: [],
                    id_sparepart: filters.id_sparepart,
                    id_kantor: filters.id_kantor,
                    merk: filters.merk,
                    kode_sparepart: filters.kode_sparepart,
                    status: filters.status,
                  })
                }
                onChangeRowsPerPage={(newPerPage, page) => {
                  setPerPage(newPerPage);

                  fetchDetailSparepart(page, newPerPage, {
                    id: [],
                    id_sparepart: filters.id_sparepart,
                    id_kantor: filters.id_kantor,
                    merk: filters.merk,
                    kode_sparepart: filters.kode_sparepart,
                    status: filters.status,
                  });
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
