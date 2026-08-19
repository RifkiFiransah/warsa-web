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
  const [optionsAlokasi, setOptionsAlokasi] = useState([]);
  const [optionsKomoditas, setOptionsKomoditas] = useState([]);
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [optionsGudang, setOptionsGudang] = useState([]);
  const [optionsProvinsi, setOptionsProvinsi] = useState([]);
  const [optionsKabupatenKota, setOptionsKabupatenKota] = useState([]);
  const [optionsKecamatan, setOptionsKecamatan] = useState([]);
  const [optionsDesaKelurahan, setOptionsDesaKelurahan] = useState([]);
  const [filters, setFilters] = useState({
    id_alokasi: [],
    id_komoditas: [],
    id_gudang: [],
    id_kantor: [],
    id_provinsi: [],
    id_kabupaten_kota: [],
    id_kecamatan: [],
    id_desa_kelurahan: [],
    nomor_wo: null,
    tanggal_dokumen_awal: null,
    tanggal_dokumen_akhir: null,
  });
  const [tempFilters, setTempFilters] = useState({
    ...filters,
  });

  const handleAddClick = () => setCurrentView("add");

  const handlePageChange = (item) => {
    setDetailId(item.id_wo);
    setCurrentView("detail");
  };

  const handleBackClick = () => {
    setCurrentView("index");
    fetchWO(tempFilters);
  };

  const fetchWO = async (
    id_alokasi_list = [],
    id_komoditas_list = [],
    id_kantor_list = [],
    id_gudang_list = [],
    id_provinsi_list = [],
    id_kabupaten_kota_list = [],
    id_kecamatan_list = [],
    id_desa_kelurahan_list = [],
    nomor_wo = null,
    tanggal_dokumen_awal = null,
    tanggal_dokumen_akhir = null,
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
        `${API_BASE_URL}/wo/filtered`,
        {
          id_alokasi: id_alokasi_list,
          id_komoditas: id_komoditas_list,
          id_kantor: id_kantor_list,
          id_gudang: id_gudang_list,
          id_provinsi: id_provinsi_list,
          id_kabupaten_kota: id_kabupaten_kota_list,
          id_kecamatan: id_kecamatan_list,
          id_desa_kelurahan: id_desa_kelurahan_list,
          nomor_wo: nomor_wo,
          tanggal_dokumen_awal,
          tanggal_dokumen_akhir,
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      setData(response.data);
    } catch (error) {
      console.error("Error fetching user:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data user",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const fetchAlokasi = async () => {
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
      const response = await axios.get(`${API_BASE_URL}/alokasi`, {
        headers: { Authorization: token },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_alokasi,
        label: data.alokasi,
      }));
      setOptionsAlokasi(options);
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

  const fetchKomoditas = async () => {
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
      const response = await axios.get(`${API_BASE_URL}/komoditas`, {
        headers: { Authorization: token },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_komoditas,
        label: data.komoditas,
      }));
      setOptionsKomoditas(options);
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

  const fetchKantor = async () => {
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
      const response = await axios.get(`${API_BASE_URL}/kantor`, {
        headers: { Authorization: token },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_kantor,
        label: data.nama_kantor,
      }));
      setOptionsKantor(options);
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

  const fetchGudang = async (id_kantor_list = []) => {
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
        `${API_BASE_URL}/gudang/kantor`,
        { id_kantor: id_kantor_list },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_gudang,
        label: data.nama_gudang,
      }));
      setOptionsGudang(options);
    } catch (error) {
      console.error("Error fetching gudang:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data unit/gudang",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const fetchPovinsi = async () => {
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
      const response = await axios.get(`${API_BASE_URL}/provinsi`, {
        headers: { Authorization: token },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_provinsi,
        label: data.provinsi,
      }));
      setOptionsProvinsi(options);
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

  const fetchKabupatenKota = async (id_provinsi_list = []) => {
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
        `${API_BASE_URL}/kabupatenkota/provinsi`,
        { id_provinsi: id_provinsi_list },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_kabupaten_kota,
        label: data.kabupaten_kota,
      }));
      setOptionsKabupatenKota(options);
    } catch (error) {
      console.error("Error fetching gudang:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data unit/gudang",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const fetchKecamatan = async (id_kabupaten_kota_list = []) => {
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
        `${API_BASE_URL}/kecamatan/kabupatenkota`,
        { id_kabupaten_kota: id_kabupaten_kota_list },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_kecamatan,
        label: data.kecamatan,
      }));
      setOptionsKecamatan(options);
    } catch (error) {
      console.error("Error fetching kecamatan:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data kecamatan",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const fetchDesaKelurahan = async (id_kecamatan_list = []) => {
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
        `${API_BASE_URL}/desakelurahan/kecamatan`,
        { id_kecamatan: id_kecamatan_list },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_desa_kelurahan,
        label: data.desa_kelurahan,
      }));
      setOptionsDesaKelurahan(options);
    } catch (error) {
      console.error("Error fetching desa kelurahan:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data desa kelurahan",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  useEffect(() => {
    fetchAlokasi();
    fetchKomoditas();
    fetchKantor();
    fetchPovinsi();
  }, [token]);

  useEffect(() => {
    if (tempFilters.id_kantor && tempFilters.id_kantor.length > 0) {
      fetchGudang(tempFilters.id_kantor);
    } else {
      setOptionsGudang([]);
    }
  }, [tempFilters.id_kantor]);

  useEffect(() => {
    if (tempFilters.id_provinsi && tempFilters.id_provinsi.length > 0) {
      fetchKabupatenKota(tempFilters.id_provinsi);
    } else {
      setOptionsKabupatenKota([]);
    }
  }, [tempFilters.id_provinsi]);

  useEffect(() => {
    if (
      tempFilters.id_kabupaten_kota &&
      tempFilters.id_kabupaten_kota.length > 0
    ) {
      fetchKecamatan(tempFilters.id_kabupaten_kota);
    } else {
      setOptionsKecamatan([]);
    }
  }, [tempFilters.id_kabupaten_kota]);

  useEffect(() => {
    if (tempFilters.id_kecamatan && tempFilters.id_kecamatan.length > 0) {
      fetchDesaKelurahan(tempFilters.id_kecamatan);
    } else {
      setOptionsDesaKelurahan([]);
    }
  }, [tempFilters.id_kecamatan]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setTempFilters((prev) => ({ ...prev, [id]: value }));
  };

  const handleApplyFilter = () => {
    if (!tempFilters.id_alokasi || tempFilters.id_alokasi.length === 0) {
      Swal.fire({
        title: "Peringatan",
        text: "Setidaknya pilih Alokasi terlebih dahulu",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    const id_alokasi_list = tempFilters.id_alokasi?.length
      ? tempFilters.id_alokasi
      : [];
    const id_komoditas_list = tempFilters.id_komoditas?.length
      ? tempFilters.id_komoditas
      : [];
    const id_kantor_list = tempFilters.id_kantor?.length
      ? tempFilters.id_kantor
      : [];
    const id_gudang_list = tempFilters.id_gudang?.length
      ? tempFilters.id_gudang
      : [];
    const id_provinsi_list = tempFilters.id_provinsi?.length
      ? tempFilters.id_provinsi
      : [];
    const id_kabupaten_kota_list = tempFilters.id_kabupaten_kota?.length
      ? tempFilters.id_kabupaten_kota
      : [];
    const id_kecamatan_list = tempFilters.id_kecamatan?.length
      ? tempFilters.id_kecamatan
      : [];
    const id_desa_kelurahan_list = tempFilters.id_desa_kelurahan?.length
      ? tempFilters.id_desa_kelurahan
      : [];
    fetchWO(
      id_alokasi_list,
      id_komoditas_list,
      id_kantor_list,
      id_gudang_list,
      id_provinsi_list,
      id_kabupaten_kota_list,
      id_kecamatan_list,
      id_desa_kelurahan_list,
      tempFilters.nomor_wo,
      tempFilters.tanggal_dokumen_awal,
      tempFilters.tanggal_dokumen_akhir,
    );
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
                      Data Working Order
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
                untuk menambahkan data Working Order.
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
                      <label htmlFor="id_alokasi" className="form-label">
                        Pilih Alokasi
                      </label>
                      <Select
                        options={optionsAlokasi}
                        value={optionsAlokasi.filter((opt) =>
                          tempFilters.id_alokasi?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_alokasi: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Alokasi"
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_komoditas" className="form-label">
                        Pilih Komoditas
                      </label>
                      <Select
                        options={optionsKomoditas}
                        value={optionsKomoditas.filter((opt) =>
                          tempFilters.id_komoditas?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_komoditas: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Komoditas"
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
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_gudang" className="form-label">
                        Pilih Gudang
                      </label>
                      <Select
                        options={optionsGudang}
                        value={optionsGudang.filter((opt) =>
                          tempFilters.id_gudang?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_gudang: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Gudang"
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_provinsi" className="form-label">
                        Pilih Povinsi
                      </label>
                      <Select
                        options={optionsProvinsi}
                        value={optionsProvinsi.filter((opt) =>
                          tempFilters.id_provinsi?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_provinsi: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Povinsi"
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_kabupaten_kota" className="form-label">
                        Pilih Kabuapten/Kota
                      </label>
                      <Select
                        options={optionsKabupatenKota}
                        value={optionsKabupatenKota.filter((opt) =>
                          tempFilters.id_kabupaten_kota?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_kabupaten_kota: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Kabuapten/Kota"
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_kecamatan" className="form-label">
                        Pilih Kecamatan
                      </label>
                      <Select
                        options={optionsKecamatan}
                        value={optionsKecamatan.filter((opt) =>
                          tempFilters.id_kecamatan?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_kecamatan: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Kecamatan"
                      />
                    </div>
                    <div className="col-md-3 col-sm-12 mb-3">
                      <label htmlFor="id_desa_kelurahan" className="form-label">
                        Desa/Kelurahan
                      </label>
                      <Select
                        options={optionsDesaKelurahan}
                        value={optionsDesaKelurahan.filter((opt) =>
                          tempFilters.id_desa_kelurahan?.includes(opt.value),
                        )}
                        onChange={(selectedOptions) =>
                          setTempFilters({
                            ...tempFilters,
                            id_desa_kelurahan: selectedOptions
                              ? selectedOptions.map((opt) => opt.value)
                              : [],
                          })
                        }
                        isClearable
                        isMulti
                        placeholder="Pilih Desa/Kelurahan"
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label htmlFor="nomor_wo" className="form-label">
                        Nomor WO
                      </label>
                      <input
                        id="nomor_wo"
                        type="text"
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label
                        htmlFor="tanggal_dokumen_awal"
                        className="form-label"
                      >
                        Range Tanggal Dokumen Awal
                      </label>
                      <input
                        id="tanggal_dokumen_awal"
                        type="date"
                        className="form-control text-uppercase"
                        onChange={handleChange}
                      />
                    </div>
                    <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
                      <label
                        htmlFor="tanggal_dokumen_akhir"
                        className="form-label"
                      >
                        Range Tanggal Dokumen Akhir
                      </label>
                      <input
                        id="tanggal_dokumen_akhir"
                        type="date"
                        className="form-control text-uppercase"
                        onChange={handleChange}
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
                    <tr>
                      <th style={{ width: "5px" }}>No</th>
                      <th>Nomor WO</th>
                      <th>Tanggal Dokumen</th>
                      <th>Tanggal Muat</th>
                      <th>Gudang</th>
                      <th>PIC</th>
                      <th>Provinsi</th>
                      <th>Kabupaten/Kota</th>
                      <th>Komoditas</th>
                      <th>Jumlah PBP</th>
                      <th>Quantum</th>
                    </tr>
                  </thead>
                  <tbody className="table-border-bottom-0">
                    {data.map((item, index) => (
                      <tr
                        key={item.id_wo}
                        onClick={() => handlePageChange(item)}
                        style={{ cursor: "pointer" }}
                      >
                        <td>{index + 1}.</td>
                        <td>{item.nomor_wo}</td>
                        <td>
                          {new Date(item.tanggal_dokumen).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            },
                          )}
                        </td>
                        <td>
                          {new Date(item.tanggal_muat).toLocaleDateString(
                            "id-ID",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            },
                          )}
                        </td>
                        <td>{item.nama_gudang}</td>
                        <td>{item.nama_lengkap}</td>
                        <td>{item.provinsi}</td>
                        <td>{item.kabupaten_kota}</td>
                        <td>{item.komoditas}</td>
                        <td>
                          {new Intl.NumberFormat("id-ID").format(
                            item.total_pbp,
                          )}
                        </td>
                        <td>
                          {item.id_komoditas === 1
                            ? `${new Intl.NumberFormat("id-ID").format(
                                item.total_pbp * 20,
                              )} Kg`
                            : item.id_komoditas === 2
                              ? `${new Intl.NumberFormat("id-ID").format(
                                  item.total_pbp * 4,
                                )} Liter`
                              : "-"}
                        </td>
                      </tr>
                    ))}

                    {/* Total */}
                    {(() => {
                      // Konversi ke BigInt supaya aman untuk angka besar
                      const totalBeras = data
                        .filter((item) => item.id_komoditas === 1)
                        .reduce(
                          (sum, item) => sum + BigInt(item.total_pbp),
                          BigInt(0),
                        );
                      const totalMinyak = data
                        .filter((item) => item.id_komoditas === 2)
                        .reduce(
                          (sum, item) => sum + BigInt(item.total_pbp),
                          BigInt(0),
                        );

                      // Format ribuan untuk BigInt
                      const formatBigInt = (num) =>
                        num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");

                      return (
                        <>
                          {/* Total Beras */}
                          <tr
                            style={{
                              fontWeight: "bold",
                              backgroundColor: "#f5f5f5",
                            }}
                          >
                            <td colSpan={9} className="text-end">
                              Total Beras:
                            </td>
                            <td>{formatBigInt(totalBeras)}</td>
                            <td>{`${formatBigInt(
                              totalBeras * BigInt(20),
                            )} Kg`}</td>
                            <td></td>
                          </tr>

                          {/* Total Minyak */}
                          <tr
                            style={{
                              fontWeight: "bold",
                              backgroundColor: "#f5f5f5",
                            }}
                          >
                            <td colSpan={9} className="text-end">
                              Total Minyak:
                            </td>
                            <td>{formatBigInt(totalMinyak)}</td>
                            <td>{`${formatBigInt(
                              totalMinyak * BigInt(4),
                            )} Liter`}</td>
                            <td></td>
                          </tr>
                        </>
                      );
                    })()}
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
