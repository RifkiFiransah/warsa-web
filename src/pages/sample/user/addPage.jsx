import axios from "axios";
import PropTypes from "prop-types";
import { useEffect, useState, useCallback } from "react";
import Select from "react-select";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";

const AddPage = ({ handleBackClick }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [optionsRole, setOptionsRole] = useState([]);
  const [optionsMitra, setOptionsMitra] = useState([]);
  const [setSelectedOptionKantor] = useState(null);
  const [setSelectedOptionRole] = useState(null);
  const [formData, setFormData] = useState({
    id_role: null,
    id_kantor: null,
    id_mitra: null,
    nama_lengkap: null,
    telpon: null,
    username: null,
    password: null,
    konfirmasi_password: null,
    is_deleted: 0,
  });

  const fetchKantor = useCallback(async () => {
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
  }, [API_BASE_URL, token, navigate]);

  const fetchRole = useCallback(async () => {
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
      const response = await axios.get(`${API_BASE_URL}/role`, {
        headers: { Authorization: token },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.data.map((data) => ({
        value: data.id_role,
        label: data.nama_role,
      }));
      setOptionsRole(options);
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
  }, [API_BASE_URL, token, navigate]);

  const fetchMitra = useCallback(async () => {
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
        `${API_BASE_URL}/mitra/filtered`,
        { paginate: false },
        { headers: { Authorization: token } },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: data.mitra,
      }));
      setOptionsMitra(options);
    } catch (error) {
      console.error("Error fetching data mitra:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      setOptionsMitra([]);
    }
  }, [API_BASE_URL, token]);

  useEffect(() => {
    fetchKantor();
    fetchRole();
    fetchMitra();
  }, [token, fetchKantor, fetchRole, fetchMitra]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    console.log("Form Data on Save:", formData);
    if (
      !formData.id_role ||
      !formData.id_kantor ||
      !formData.nama_lengkap ||
      !formData.telpon ||
      !formData.username ||
      !formData.password ||
      !formData.konfirmasi_password ||
      (formData.id_role == 8 && !formData.id_mitra)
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
    if (formData.password !== formData.konfirmasi_password) {
      Swal.fire({
        title: "Peringatan",
        text: "Password dan Konfirmasi Password harus sama",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }
    const payload = {
      id_role: formData.id_role,
      id_kantor: formData.id_kantor,
      id_mitra: formData.id_role == 8 ? formData.id_mitra : null,
      nama_lengkap: formData.nama_lengkap,
      telpon: formData.telpon,
      username: formData.username,
      password: formData.password,
      is_deleted: formData.is_deleted,
    };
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
      await axios.post(`${API_BASE_URL}/user`, payload, {
        headers: { Authorization: token },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Berhasil",
        text: "Data User berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => {
        handleBackClick();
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
            <span className="menu-header-text fs-6">Tambah Data User</span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama User.
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_role" className="form-label">
          Role
        </label>
        <Select
          id="id_role"
          options={optionsRole}
          value={optionsRole.find(
            (option) => option.value === formData.id_role,
          )}
          onChange={(selected) => {
            setSelectedOptionKantor(selected);
            setFormData((prev) => ({
              ...prev,
              id_role: selected?.value || null,
              id_mitra: selected?.value == 8 ? prev.id_mitra : null,
            }));
          }}
          placeholder="Pilih Role"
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
            setSelectedOptionRole(selected);
            setFormData((prev) => ({
              ...prev,
              id_kantor: selected?.value || null,
            }));
          }}
          placeholder="Pilih Kantor"
        />
      </div>

      {formData.id_role == 8 && (
        <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
          <label htmlFor="id_mitra" className="form-label">
            Mitra
          </label>
          <Select
            id="id_mitra"
            options={optionsMitra}
            value={optionsMitra.find(
              (option) => option.value === formData.id_mitra,
            )}
            onChange={(selected) => {
              setFormData((prev) => ({
                ...prev,
                id_mitra: selected?.value || null,
              }));
            }}
            placeholder="Pilih Mitra"
          />
        </div>
      )}
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nama_lengkap" className="form-label">
          NAMA LENGKAP
        </label>
        <input
          id="nama_lengkap"
          type="text"
          className="form-control"
          placeholder="NAMA LENGKAP"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="telpon" className="form-label">
          TELPON
        </label>
        <input
          id="telpon"
          type="text"
          className="form-control"
          placeholder="000000000000"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="username" className="form-label">
          USERNAME
        </label>
        <input
          id="username"
          type="text"
          className="form-control"
          placeholder="USERNAME"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="password" className="form-label">
          PASSWORD
        </label>
        <input
          id="password"
          type="password"
          className="form-control"
          placeholder="PASSWORD"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="konfirmasi_password" className="form-label">
          KONFIRMASI PASSWORD
        </label>
        <input
          id="konfirmasi_password"
          type="password"
          className="form-control"
          placeholder="PASSWORD"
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
};
export default AddPage;
