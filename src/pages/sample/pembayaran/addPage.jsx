import axios from "axios";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import Select from "react-select";
import Swal from "sweetalert2";

const AddPage = ({ handleBackClick, handlePageChange }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const id_user = localStorage.getItem("id_user");
  const id_kantor = localStorage.getItem("id_kantor");
  const kode_kantor = localStorage.getItem("kode_kantor");
  const [optionsAlokasi, setOptionsAlokasi] = useState([]);
  const [optionsKomoditas, setOptionsKomoditas] = useState([]);
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [optionsGudang, setOptionsGudang] = useState([]);
  const [optionsPIC, setOptionsPIC] = useState([]);
  const [formData, setFormData] = useState({
    id_alokasi: null,
    id_komoditas: null,
    id_kantor: [],
    id_gudang: [],
    id_pic: [],
    nomor_wo: "",
    tanggal_dokumen: null,
    tanggal_muat: null,
    created_by: id_user,
    updated_by: id_user,
  });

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

  const fetchUser = async (id_kantor_list = [], id_role_list = [4]) => {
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
        `${API_BASE_URL}/user/filters`,
        { id_kantor: id_kantor_list, id_role: id_role_list },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.map((data) => ({
        value: data.id_user,
        label: data.nama_lengkap,
      }));
      setOptionsPIC(options);
    } catch (error) {
      console.error("Error fetching data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const fetchWO = async (
    id_alokasi_list,
    id_komoditas_list,
    id_kantor_list,
    id_gudang_list,
    id_provinsi_list,
    id_kabupaten_kota_list,
    id_kecamatan_list,
    id_desa_kelurahan_list,
    nomor_wo,
    tanggal_dokumen_awal,
    tanggal_dokumen_akhir,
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
      return response.data.length + 1;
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

  useEffect(() => {
    fetchAlokasi();
    fetchKomoditas();
    fetchKantor();
  }, [token]);

  useEffect(() => {
    if (formData.id_kantor && formData.id_kantor.length > 0) {
      fetchGudang(formData.id_kantor);
      const id_kantor_list = formData.id_kantor?.length
        ? formData.id_kantor
        : [];
      const id_role_list = [];
      fetchUser(id_kantor_list, id_role_list);
    } else {
      setOptionsGudang([]);
      setOptionsPIC([]);
    }
  }, [formData.id_kantor]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    if (
      !formData.id_alokasi ||
      !formData.id_komoditas ||
      !formData.id_kantor[0] ||
      !formData.id_gudang[0] ||
      !formData.id_pic[0] ||
      !formData.tanggal_dokumen ||
      !formData.tanggal_muat ||
      !formData.created_by ||
      !formData.updated_by
    ) {
      Swal.fire({
        title: "Peringatan",
        text: "Data tidak boleh kosong",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }
    let nomor_wo = `WO-`;
    const id_alokasi_list = [1];
    const id_komoditas_list = [];
    const id_kantor_list = [id_kantor];
    const id_gudang_list = [];
    const id_provinsi_list = [];
    const id_kabupaten_kota_list = [];
    const id_kecamatan_list = [];
    const id_desa_kelurahan_list = [];
    const nomor_wo_wo = null;
    const tanggal_dokumen_awal = null;
    const tanggal_dokumen_akhir = null;
    let bahan_nomor_wo = await fetchWO(
      id_alokasi_list,
      id_komoditas_list,
      id_kantor_list,
      id_gudang_list,
      id_provinsi_list,
      id_kabupaten_kota_list,
      id_kecamatan_list,
      id_desa_kelurahan_list,
      nomor_wo_wo,
      tanggal_dokumen_awal,
      tanggal_dokumen_akhir,
    );
    const paddedWO = String(bahan_nomor_wo).padStart(3, "0");

    const now = new Date();
    const bulan = String(now.getMonth() + 1).padStart(2, "0");
    const tahun = now.getFullYear();

    nomor_wo = nomor_wo + paddedWO + `/${bulan}/${tahun}/${kode_kantor}`;

    if (formData.id_komoditas == 1) {
      nomor_wo += "/BERAS";
    } else {
      nomor_wo += "/MINYAK";
    }
    const payload = {
      id_alokasi: formData.id_alokasi,
      id_komoditas: formData.id_komoditas,
      id_gudang: formData.id_gudang[0],
      id_pic: formData.id_pic[0],
      nomor_wo: nomor_wo,
      tanggal_dokumen: formData.tanggal_dokumen,
      tanggal_muat: formData.tanggal_muat,
      created_by: formData.created_by,
      updated_by: formData.updated_by,
    };
    console.log(payload);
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
      const response = await axios.post(`${API_BASE_URL}/wo`, payload, {
        headers: { Authorization: token },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => {
        handlePageChange(response.data.data);
      });
    } catch (error) {
      console.error("Error update data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menambahkan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  return (
    <div className="row">
      <div className="col-12">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">
              Tambah Data Working Order
            </span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Working Order.
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_alokasi" className="form-label">
          Alokasi
        </label>
        <Select
          id="id_alokasi"
          options={optionsAlokasi}
          value={optionsAlokasi.find(
            (option) => option.value === formData.id_alokasi,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_alokasi: selected?.value || null,
            }));
          }}
          placeholder="Pilih Alokasi"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_komoditas" className="form-label">
          Komoditas
        </label>
        <Select
          id="id_komoditas"
          options={optionsKomoditas}
          value={optionsKomoditas.find(
            (option) => option.value === formData.id_komoditas,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_komoditas: selected?.value || null,
            }));
          }}
          placeholder="Pilih Komoditas"
          isClearable
        />
      </div>
      <div className="col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_kantor" className="form-label">
          Pilih Kantor
        </label>
        <Select
          options={optionsKantor}
          value={
            optionsKantor.find((opt) =>
              formData.id_kantor?.includes(opt.value),
            ) || []
          }
          onChange={(selected) =>
            setFormData((prev) => ({
              ...prev,
              id_kantor: selected ? [selected.value] : [],
            }))
          }
          placeholder="Pilih Kantor"
          isClearable
        />
      </div>
      <div className="col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_gudang" className="form-label">
          Pilih Gudang
        </label>
        <Select
          options={optionsGudang}
          value={
            optionsGudang.find((opt) =>
              formData.id_gudang?.includes(opt.value),
            ) || []
          }
          onChange={(selected) =>
            setFormData((prev) => ({
              ...prev,
              id_gudang: selected ? [selected.value] : [],
            }))
          }
          placeholder="Pilih Gudang"
          isClearable
        />
      </div>
      <div className="col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_pic" className="form-label">
          Pilih PIC
        </label>
        <Select
          options={optionsPIC}
          value={
            optionsPIC.find((opt) => formData.id_pic?.includes(opt.value)) || []
          }
          onChange={(selected) =>
            setFormData((prev) => ({
              ...prev,
              id_pic: selected ? [selected.value] : [],
            }))
          }
          placeholder="Pilih PIC"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_dokumen" className="form-label">
          Tanggal Pembuatan Dokumen
        </label>
        <input
          id="tanggal_dokumen"
          type="date"
          className="form-control text-uppercase"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_muat" className="form-label">
          Tanggal Pemuatan Barang
        </label>
        <input
          id="tanggal_muat"
          type="date"
          className="form-control text-uppercase"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="proses" className="form-label">
          Proses
        </label>
        <button className="btn btn-primary w-100" onClick={handleSave}>
          SIMPAN DATA
        </button>
      </div>
    </div>
  );
};
AddPage.propTypes = {
  handleBackClick: PropTypes.func.isRequired,
  handlePageChange: PropTypes.func.isRequired,
};
export default AddPage;
