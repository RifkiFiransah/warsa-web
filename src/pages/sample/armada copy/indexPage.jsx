/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AddPage from "./addPage";
import DetailPage from "./detailPage";
import axios from "axios";
import Select from "react-select";
import Swal from "sweetalert2";

const IndexPage = () => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [data, setData] = useState([]);
  const [detailId, setDetailId] = useState(null);
  const [currentView, setCurrentView] = useState("index");
  const [showFilters, setShowFilters] = useState(false);
  const [optionsJenisKendaraan, setOptionsJenisKendaraan] = useState([]);
  const [optionsVendor, setOptionsVendor] = useState([]);

  const optionsStatus = [
    { value: "Aktif", label: "AKTIF" },
    { value: "Tidak Aktif", label: "TIDAK AKTIF" },
  ];

  const [filters, setFilters] = useState({
    id_jenis_kendaraan: [],
    id_vendor: [],
    nopol: "",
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
  };

  const fetchJenisKendaraan = async (id, jenis_kendaraan, status) => {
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
        `${API_BASE_URL}/jeniskendaraan/filtered`,
        {
          id: [],
          jenis_kendaraan,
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
        label: data.jenis_kendaraan,
      }));
      setOptionsJenisKendaraan(options);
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
        navigate("/login");
        return;
      }
    }
  };

  const fetchVendor = async () => {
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
        `${API_BASE_URL}/vendor/filtered`,
        {
          id_kantor: [],
          vendor: "",
          penanggung_jawab: "",
          telpon: "",
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: data.vendor,
      }));
      setOptionsVendor(options);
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
        navigate("/login");
        return;
      }
    }
  };

  const fetchArmada = async (
    id = [],
    nopol,
    id_jenis_kendaraan,
    id_vendor,
    status = [],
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
        `${API_BASE_URL}/kendaraan/filtered`,
        { id, nopol, id_jenis_kendaraan, id_vendor, status },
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
    fetchJenisKendaraan();
    fetchVendor();
  }, [token]);

  const handleApplyFilter = () => {
    setFilters(tempFilters);
    fetchArmada(
      [],
      tempFilters.nopol,
      tempFilters.id_jenis_kendaraan,
      tempFilters.id_vendor,
      tempFilters.status,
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
                    <span className="menu-header-text fs-6">Data Armada</span>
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
                untuk menambahkan data Armada.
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
                      <label htmlFor="id_vendor" className="form-label">
                        Pilih Vendor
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
                        placeholder="Pilih Vendor"
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label
                        htmlFor="id_jenis_kendaraan"
                        className="form-label"
                      >
                        Pilih Jenis Kendaraan
                      </label>
                      <Select
                        options={optionsJenisKendaraan}
                        value={optionsJenisKendaraan.filter((opt) =>
                          tempFilters.id_jenis_kendaraan?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_jenis_kendaraan: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Jenis Kendaraan"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="nopol" className="form-label">
                        Nopol
                      </label>
                      <input
                        id="nopol"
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
            <div className="col-lg-12">
              <div className="table-responsive text-nowrap">
                <table className="table">
                  <thead>
                    <tr style={{ cursor: "pointer" }}>
                      <th style={{ width: "5px" }}>No</th>
                      <th>Vendor</th>
                      <th>Jenis Kendaraan</th>
                      <th>Nopol</th>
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
                        <td>{item.nama_vendor}</td>
                        <td>{item.jenis_kendaraan}</td>
                        <td>{item.nopol}</td>
                        <td>{item.status}</td>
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
