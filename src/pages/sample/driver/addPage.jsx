import axios from "axios";
import PropTypes from "prop-types";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import Swal from "sweetalert2";

const AddPage = ({ handleBackClick }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [optionsVendor, setOptionsVendor] = useState([]);

  const [formData, setFormData] = useState({
    id_role: 6,
    username: "",
    password: "",
    status: "Aktif",
    id_user: null,
    id_vendor: null,
    vendor: null,
    nama_lengkap: "",
    telpon: "",
    ktp: null,
    sim: null,
  });

  const fetchVendor = useCallback(
    async (id, jenis_pekerjaan, status) => {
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
            id,
            jenis_pekerjaan,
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
          label: data.vendor,
        }));
        setOptionsVendor(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        setOptionsVendor([]);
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
    },
    [API_BASE_URL, token, navigate],
  );

  useEffect(() => {
    fetchVendor([], "", "", [], "");
  }, [token, fetchVendor]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    const requiredFields = [
      "username",
      "password",
      "id_vendor",
      "nama_lengkap",
      "telpon",
      "sim",
      "ktp",
    ];

    const isEmpty = requiredFields.some((field) => !formData[field]);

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
      payload.append("id_vendor", formData.id_vendor);
      payload.append("vendor", formData.vendor);
      payload.append("nama_lengkap", formData.nama_lengkap);
      payload.append("telpon", formData.telpon);
      if (formData.ktp) payload.append("ktp", formData.ktp);
      if (formData.sim) payload.append("sim", formData.sim);

      await axios.post(`${API_BASE_URL}/driver`, payload, {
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
            <span className="menu-header-text fs-6">Tambah Data Driver</span>
          </div>
        </div>
      </div>

      <div className="col-12 mb-3">
        Klik{" "}
        <button className="fw-bold btn btn-link p-0" onClick={handleBackClick}>
          disini
        </button>{" "}
        untuk kembali ke menu utama Driver.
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
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="sim" className="form-label">
          SIM
        </label>
        <input
          type="file"
          className="form-control"
          id="sim"
          onChange={(e) => {
            const file = e.target.files[0];
            setFormData((prev) => ({ ...prev, sim: file }));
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
