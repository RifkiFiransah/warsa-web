import axios from "axios";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import Select from "react-select";
import Swal from "sweetalert2";

const AddPage = ({ handleBackClick, handlePageChange }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [optionsSparepart, setOptionsSparepart] = useState([]);

  const [formData, setFormData] = useState({
    id_sparepart: [],
    id_kantor: [],
    merk: "",
    kode_sparepart: "",
    foto_stnk: "",
    path_sparepart: "",
    sparepart: "",
    status: "Aktif",
  });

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
      const response = await axios.post(
        `${API_BASE_URL}/kantor/filtered`,
        {
          id: [],
          kantor: "",
          status: ["Aktif"],
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: data.kantor,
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
        // eslint-disable-next-line no-undef
        navigate("/login");
        return;
      }
    }
  };

  const fetchSparepart = async () => {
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
        `${API_BASE_URL}/sparepart/filtered`,
        {
          id: [],
          sparepart: "",
          status: ["Aktif"],
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: data.sparepart,
      }));
      setOptionsSparepart(options);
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

  useEffect(() => {
    fetchKantor();
    fetchSparepart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    const requiredFields = [
      "id_sparepart",
      "id_kantor",
      "merk",
      "kode_sparepart",
      "status",
      "foto_sparepart",
    ];

    if (requiredFields.some((field) => !formData[field])) {
      Swal.fire({
        title: "Peringatan",
        text: "Data tidak boleh kosong",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    const payload = new FormData();
    payload.append("id_sparepart", formData.id_sparepart);
    payload.append("merk", formData.merk);
    payload.append("kode_sparepart", formData.kode_sparepart);
    payload.append("status", formData.status);
    payload.append("sparepart", formData.sparepart);
    payload.append("id_kantor", formData.id_kantor);
    if (formData.foto_sparepart) {
      payload.append("foto_sparepart", formData.foto_sparepart);
    }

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
        `${API_BASE_URL}/itemsparepart`,
        payload,
        {
          headers: {
            Authorization: token,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      console.log(response.data.result.id);

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handlePageChange({ id: response.data.result.id }));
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
            <span className="menu-header-text fs-6">Tambah Data Sparepart</span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Sparepart.
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_sparepart" className="form-label">
          Jenis Sparepart
        </label>
        <Select
          id="id_sparepart"
          options={optionsSparepart}
          value={optionsSparepart.find(
            (option) => option.value === formData.id_sparepart,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_sparepart: selected?.value || null,
              sparepart: selected?.label || null,
            }));
          }}
          placeholder="Pilih Jenis Sparepart"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_kantor" className="form-label">
          Kantor
        </label>
        <Select
          id="id_kantor"
          options={optionsKantor}
          value={optionsKantor.find(
            (option) => option.value === formData.id_kantor,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_kantor: selected?.value || null,
              kantor: selected?.label || null,
            }));
          }}
          placeholder="Pilih Kantor"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="merk" className="form-label">
          Merk
        </label>
        <input
          type="text"
          className="form-control"
          id="merk"
          placeholder="Merk"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="kode_sparepart" className="form-label">
          Kode Sparepart
        </label>
        <input
          type="text"
          className="form-control"
          id="kode_sparepart"
          placeholder="Kode Sparepart"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="foto_sparepart" className="form-label">
          Foto Sparepart
        </label>
        <input
          type="file"
          className="form-control"
          id="foto_sparepart"
          onChange={(e) => {
            const file = e.target.files[0];
            setFormData((prev) => ({ ...prev, foto_sparepart: file }));
          }}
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
};
export default AddPage;
