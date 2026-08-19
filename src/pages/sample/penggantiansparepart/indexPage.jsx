/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import AddPage from "./addPage";
import DetailPage from "./detailPage";
import axios from "axios";
import Select from "react-select";
import Swal from "sweetalert2";

const IndexPage = () => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [data, setData] = useState([]);
  const [detailId, setDetailId] = useState(null);
  const [currentView, setCurrentView] = useState("index");
  const [showFilters, setShowFilters] = useState(false);
  const [optionMaintenance, setOptionMaintenance] = useState([]);
  const [optionNondriver, setOptionNondriver] = useState([]);

  const optionsStatus = [
    { value: "REVIEW", label: "REVIEW" },
    { value: "DISETUJUI", label: "DISETUJUI" },
    { value: "TIDAK DISETUJUI", label: "TIDAK DISETUJUI" },
  ];

  const [filters, setFilters] = useState({
    id_maintenance: [],
    id_pemohon: [],
    id_pemberi_persetujuan: "",
    status_pergantian_sparepart: [],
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
  };

  const fetchMaintenance = async (id, maintenance, status) => {
    let loadingTimeout;
    let loadingShown = false;
    try {
      loadingTimeout = setTimeout(() => {
        loadingShown = true;
        Swal.fire({
          title: "Mohon tunggu...",
          text: "Sedang memproses data",
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });
      }, 1000);
      const response = await axios.post(
        `${API_BASE_URL}/maintenance/filtered`,
        {
          id: [],
          maintenance,
          status,
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: data.jenis_maintenance.maintenance,
      }));
      setOptionMaintenance(options);
    } catch (error) {
      console.error("Error fetching data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        // eslint-disable-next-line no-undef
        navigate("/login");
        return;
      }
    }
  };

  const fetchNondriver = async () => {
    let loadingTimeout;
    let loadingShown = false;
    try {
      loadingTimeout = setTimeout(() => {
        loadingShown = true;
        Swal.fire({
          title: "Mohon tunggu...",
          text: "Sedang memproses data",
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          },
        });
      }, 1000);
      const response = await axios.post(
        `${API_BASE_URL}/nondriver/filtered`,
        {
          id: [],
          nama_lengkap: "",
          status: [],
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: data.nama_lengkap,
      }));
      setOptionNondriver(options);
    } catch (error) {
      console.error("Error fetching data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        // eslint-disable-next-line no-undef
        navigate("/login");
        return;
      }
    }
  };

  const fetchPenggantianSparepart = async (
    id = [],
    id_maintenance = [],
    id_pemohon = [],
    id_pemberi_persetujuan = [],
    status_pergantian_sparepart = [],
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
          didOpen: () => {
            Swal.showLoading();
          },
        });
      }, 1000);
      const response = await axios.post(
        `${API_BASE_URL}/penggantiansparepart/filtered`,
        { id, id_pemohon, id_pemberi_persetujuan, status_pergantian_sparepart },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      setData(response.data.data);
    } catch (error) {
      console.error("Error fetching:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  useEffect(() => {
    fetchMaintenance();
    fetchNondriver();
  }, [token]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);
    fetchPenggantianSparepart(
      [],
      tempFilters.id_maintenance,
      tempFilters.id_pemohon,
      tempFilters.id_pemberi_persetujuan,
      tempFilters.status_pergantian_sparepart,
    );
  };

  const handleChange = (e) => {
    const { id, value } = e.target;
    setTempFilters((prev) => ({ ...prev, [id]: value }));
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
                    <span className="menu-header-text fs-6">Data Penggantian Sparepart</span>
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
                untuk menambahkan data Penggantian Sparepart.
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
                      <label
                        htmlFor="id_pemohon"
                        className="form-label"
                      >
                        Pilih Pemohon
                      </label>
                      <Select
                        options={optionNondriver}
                        value={optionNondriver.filter((opt) =>
                          tempFilters.id_pemohon?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_pemohon: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Pemohon"
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label
                        htmlFor="id_maintenance"
                        className="form-label"
                      >
                        Pilih Maintenance
                      </label>
                      <Select
                        options={optionMaintenance}
                        value={optionMaintenance.filter((opt) =>
                          tempFilters.id_maintenance?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_maintenance: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Maintenance"
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_pemberi_persetujuan" className="form-label">
                        Pilih Pemberi Persetujuan
                      </label>
                      <Select
                        options={optionNondriver}
                        value={optionNondriver.filter((opt) =>
                          tempFilters.id_pemberi_persetujuan?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_pemberi_persetujuan: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Pemberi Persetujuan"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="status_pergantian_sparepart" className="form-label">
                        Status
                      </label>
                      <Select
                        id="status_pergantian_sparepart"
                        options={optionsStatus}
                        value={optionsStatus.filter((opt) =>
                          tempFilters.status_pergantian_sparepart.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            status_pergantian_sparepart: selectedOptions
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
            <div className="col-lg-12">
              <div className="table-responsive text-nowrap">
                <table className="table">
                  <thead>
                    <tr style={{ cursor: "pointer" }}>
                      <th style={{ width: "5px" }}>No</th>
                      <th>Maintenance</th>
                      <th>Pemohon</th>
                      <th>Peresetujuan</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody className="table-border-bottom-0">
                    {data.map((item, index) => (
                      <tr
                        key={item.id}
                        onClick={() => handlePageChange(item)}
                        style={{ cursor: "pointer" }}
                      >
                        <td>{index + 1}</td>
                        <td>{item.jenis_maintenance}</td>
                        <td>{item.nama_lengkap_pemohon}</td>
                        <td>{item.nama_lengkap_pemberi_persetujuan}</td>
                        <td>{item.status_pergantian_sparepart}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
