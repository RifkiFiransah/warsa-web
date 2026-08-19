import axios from "axios";
import PropTypes from "prop-types";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import Swal from "sweetalert2";

const AddPage = ({ handleBackClick, handlePageChange }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [optionsJenisKendaraan, setOptionsJenisKendaraan] = useState([]);
  const [optionsVendor, setOptionsVendor] = useState([]);

  const [formData, setFormData] = useState({
    id_jenis_kendaraan: [],
    jenis_kendaraan: "",
    id_vendor: [],
    vendor: "",
    nopol: "",
    file_stnk: "",
    file_kendaraan: "",
    status: "Aktif",
  });

  useEffect(() => {
    const fetchJenisKendaraan = async (
      id,
      jenis_kendaraan,
      status = ["Aktif"],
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

    fetchJenisKendaraan();
    fetchVendor();
  }, [token, API_BASE_URL, navigate]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    const requiredFields = [
      "id_jenis_kendaraan",
      "id_vendor",
      "nopol",
      "file_stnk",
      "file_kendaraan",
      "status",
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
    payload.append("id_jenis_kendaraan", formData.id_jenis_kendaraan);
    payload.append("jenis_kendaraan", formData.jenis_kendaraan);
    payload.append("id_vendor", formData.id_vendor);
    payload.append("vendor", formData.vendor);
    payload.append("nopol", formData.nopol);
    if (formData.file_stnk) payload.append("file_stnk", formData.file_stnk);
    if (formData.file_kendaraan)
      payload.append("file_kendaraan", formData.file_kendaraan);
    payload.append("status", formData.status);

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

      const response = await axios.post(`${API_BASE_URL}/kendaraan`, payload, {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      });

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
            <span className="menu-header-text fs-6">Tambah Data Armada</span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Armada.
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_jenis_kendaraan" className="form-label">
          Jenis Kendaraan
        </label>
        <Select
          id="id_jenis_kendaraan"
          options={optionsJenisKendaraan}
          value={optionsJenisKendaraan.find(
            (option) => option.value === formData.id_jenis_kendaraan,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_jenis_kendaraan: selected?.value || null,
              jenis_kendaraan: selected?.label || null,
            }));
          }}
          placeholder="Pilih Jenis Kendaraan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_vendor" className="form-label">
          Vendor
        </label>
        <Select
          id="id_vendor"
          options={optionsVendor}
          value={optionsVendor.find(
            (option) => option.value === formData.id_vendor,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_vendor: selected?.value || null,
              vendor: selected?.label || null,
            }));
          }}
          placeholder="Pilih Vendor"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nopol" className="form-label">
          Nopol
        </label>
        <input
          type="text"
          className="form-control"
          id="nopol"
          placeholder="NOPOL"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="file_stnk" className="form-label">
          STNK
        </label>
        <input
          type="file"
          className="form-control"
          id="file_stnk"
          onChange={(e) => {
            const file = e.target.files[0];
            setFormData((prev) => ({ ...prev, file_stnk: file }));
          }}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="file_kendaraan" className="form-label">
          Kendaraan
        </label>
        <input
          type="file"
          className="form-control"
          id="file_kendaraan"
          onChange={(e) => {
            const file = e.target.files[0];
            setFormData((prev) => ({ ...prev, file_kendaraan: file }));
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
  handlePageChange: PropTypes.func.isRequired,
};
export default AddPage;
