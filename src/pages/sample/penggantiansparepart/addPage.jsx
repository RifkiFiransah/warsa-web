import axios from "axios";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import Select from "react-select";
import Swal from "sweetalert2";

const AddPage = ({ handleBackClick, handlePageChange }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [optionMaintenance, setOptionMaintenance] = useState([]);
  const [optionNondriver, setOptionNondriver] = useState([]);

  const [formData, setFormData] = useState({
    id_maintenance: [],
    id_pemohon: [],
    id_pemberi_persetujuan: [],
    status_pergantian_sparepart: "REVIEW",
    file_surat_pergantian_sparepart: "",
  });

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

  useEffect(() => {
    fetchMaintenance();
    fetchNondriver();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // eslint-disable-next-line no-unused-vars
  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    const requiredFields = [
      "id_maintenance",
      "id_pemohon",
      "id_pemberi_persetujuan",
      "status_pergantian_sparepart",
      "file_surat_pergantian_sparepart"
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
    payload.append("id_maintenance", formData.id_maintenance);
    payload.append("id_pemohon", formData.id_pemohon);
    payload.append("id_pemberi_persetujuan", formData.id_pemberi_persetujuan);
    payload.append("status_pergantian_sparepart", formData.status_pergantian_sparepart);
    if (formData.file_surat_pergantian_sparepart) {
      payload.append("file_surat_pergantian_sparepart", formData.file_surat_pergantian_sparepart);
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
        `${API_BASE_URL}/penggantiansparepart`,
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
            <span className="menu-header-text fs-6">Tambah Data Penggantian Sparepart</span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Penggantian Sparepart.
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_maintenance" className="form-label">
          Jenis Sparepart
        </label>
        <Select
          id="id_maintenance"
          options={optionMaintenance}
          value={optionMaintenance.find(
            (option) => option.value === formData.id_maintenance,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_maintenance: selected?.value || null,
              maintenance: selected?.label || null,
            }));
          }}
          placeholder="Pilih Jenis Sparepart"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_pemohon" className="form-label">
            Pemohon
        </label>
        <Select
          id="id_pemohon"
          options={optionNondriver}
          value={optionNondriver.find(
            (option) => option.value === formData.id_pemohon,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_pemohon: selected?.value || null,
              pemohon: selected?.label || null,
            }));
          }}
          placeholder="Pilih Pemohon"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_pemberi_persetujuan" className="form-label">
            Pemberi Persetujuan
        </label>
        <Select
          id="id_pemberi_persetujuan"
          options={optionNondriver}
          value={optionNondriver.find(
            (option) => option.value === formData.id_pemberi_persetujuan,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_pemberi_persetujuan: selected?.value || null,
              pemberi_persetujuan: selected?.label || null,
            }));
          }}
          placeholder="Pilih Pemberi Persetujuan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="file_surat_pergantian_sparepart" className="form-label">
          Foto Sparepart
        </label>
        <input
          type="file"
          className="form-control"
          id="file_surat_pergantian_sparepart"
          onChange={(e) => {
            const file = e.target.files[0];
            setFormData((prev) => ({ ...prev, file_surat_pergantian_sparepart: file }));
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
