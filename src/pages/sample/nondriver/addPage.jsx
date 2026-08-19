import axios from "axios";
import PropTypes from "prop-types";
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import Swal from "sweetalert2";

const AddPage = ({ handleBackClick }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [optionsRole, setOptionsRole] = useState([]);
  const [optionsMitra, setOptionsMitra] = useState([]);
  const [optionsVendor, setOptionsVendor] = useState([]);

  const [formData, setFormData] = useState({
    id_role: null,
    id_mitra: null,
    id_vendor: null,
    username: "",
    password: "",
    status: "Aktif",
    id_user: null,
    id_kantor: null,
    nama_lengkap: "",
    telpon: "",
    ktp: null,
    nama_kantor: "",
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
      const response = await axios.post(
        `${API_BASE_URL}/kantor/filtered`,
        {
          id: [],
          kantor: "",
          alamat: "",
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
        value: data.id,
        label: data.role,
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

  const fetchVendor = useCallback(async () => {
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
        { paginate: false },
        { headers: { Authorization: token } },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: data.vendor,
      }));
      setOptionsVendor(options);
    } catch (error) {
      console.error("Error fetching data vendor:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      setOptionsVendor([]);
    }
  }, [API_BASE_URL, token]);

  useEffect(() => {
    fetchKantor();
    fetchRole();
    fetchMitra();
    fetchVendor();
  }, [token, fetchKantor, fetchRole, fetchMitra, fetchVendor]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    const requiredFields = [
      "id_role",
      "username",
      "password",
      "status",
      "id_kantor",
      "nama_lengkap",
      "telpon",
    ];

    const isEmpty =
      requiredFields.some((field) => !formData[field]) ||
      (formData.id_role == 8 && !formData.id_mitra) ||
      (formData.id_role == 9 && !formData.id_vendor);

    if (isEmpty) {
      Swal.fire({
        title: "Peringatan",
        text: "Data tidak boleh kosong",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    const payloadUser = {
      id_role: formData.id_role,
      username: formData.username,
      password: formData.password,
      status: formData.status,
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
          didOpen: () => Swal.showLoading(),
        });
      }, 1000);

      const userRes = await axios.post(`${API_BASE_URL}/user`, payloadUser, {
        headers: { Authorization: token },
      });

      if (userRes.data.status !== "success") {
        throw new Error("Gagal menambahkan user");
      }

      const userId = userRes.data.data.result.id;

      const payload = new FormData();
      payload.append("id_user", userId);
      payload.append("id_kantor", formData.id_kantor);
      if (formData.id_role == 9 && formData.id_vendor) {
        payload.append("id_vendor", formData.id_vendor);
      }
      if (formData.id_role == 8 && formData.id_mitra) {
        payload.append("id_mitra", formData.id_mitra);
      }
      payload.append("nama_lengkap", formData.nama_lengkap);
      payload.append("telpon", formData.telpon);
      if (formData.ktp) payload.append("ktp", formData.ktp);

      await axios.post(`${API_BASE_URL}/nondriver`, payload, {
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
      }).then(handleBackClick);
    } catch (error) {
      console.error("Error save data:", error);

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text:
          error?.response?.data?.message ||
          "Terjadi kesalahan saat menambahkan data",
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
              Tambah Data Non Driver
            </span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Non Driver.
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
            setFormData((prev) => ({
              ...prev,
              id_role: selected?.value || null,
              id_mitra: selected?.value == 8 ? prev.id_mitra : null,
              id_vendor: selected?.value == 9 ? prev.id_vendor : null,
            }));
          }}
          placeholder="Pilih Role"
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
              nama_kantor: selected?.label || null,
            }));
          }}
          placeholder="Pilih Kantor"
          isClearable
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

      {formData.id_role == 9 && (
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
              }));
            }}
            placeholder="Pilih Vendor"
          />
        </div>
      )}
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nama_lengkap" className="form-label">
          Nama Lengkap
        </label>
        <input
          type="text"
          className="form-control"
          id="nama_lengkap"
          placeholder="NAMA LENGKAP"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="telpon" className="form-label">
          Telpon
        </label>
        <input
          type="text"
          className="form-control"
          id="telpon"
          placeholder="0000000000000"
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="username" className="form-label">
          Username
        </label>
        <input
          type="text"
          className="form-control"
          id="username"
          placeholder=""
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="password" className="form-label">
          Password
        </label>
        <input
          type="password"
          className="form-control"
          id="password"
          placeholder=""
          onChange={handleChange}
        />
      </div>
      {formData.id_role != 8 && (
        <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
          <label htmlFor="ktp" className="form-label">
            KTP
          </label>
          <input
            type="file"
            className="form-control"
            id="ktp"
            onChange={(e) => {
              const file = e.target.files[0];
              setFormData((prev) => ({ ...prev, ktp: file }));
            }}
          />
        </div>
      )}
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
