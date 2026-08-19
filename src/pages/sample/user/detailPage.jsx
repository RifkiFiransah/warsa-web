import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import Select from "react-select";

const DetailPage = ({ detailId, handleBackClick }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const token = localStorage.getItem("token");
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [optionsRole, setOptionsRole] = useState([]);
  const [selectedOptionKantor, setSelectedOptionKantor] = useState(null);
  const [selectedOptionRole, setSelectedOptionRole] = useState(null);

  const [formData, setFormData] = useState({
    id_role: null,
    id_kantor: null,
    nama_lengkap: null,
    telpon: null,
    username: null,
    is_deleted: 0,
  });

  const [passwordForm, setPasswordForm] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChangePassword = async () => {
    try {
      if (
        !passwordForm.oldPassword ||
        !passwordForm.newPassword ||
        !passwordForm.confirmPassword
      ) {
        return Swal.fire({
          title: "Gagal",
          text: "Data gagal diperbarui",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
      }

      if (passwordForm.newPassword !== passwordForm.confirmPassword) {
        return Swal.fire({
          title: "Gagal",
          text: "Password baru dan konfirmasi tidak sama",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
      }

      const response = await axios.put(
        `${API_BASE_URL}/user/password/${detailId}`,
        {
          old_password: passwordForm.oldPassword,
          new_password: passwordForm.newPassword,
        },
        {
          headers: { Authorization: token },
        },
      );

      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil diperbarui",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });

      setPasswordForm({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      console.error(err);
      Swal.fire({
        title: "Gagal",
        text: "Data gagal diperbarui",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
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

  const fetchRole = async () => {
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
  };

  const fetchUser = async () => {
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
      const response = await axios.get(`${API_BASE_URL}/user/${detailId}`, {
        headers: { Authorization: token },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      setFormData(response.data);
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

  useEffect(() => {
    fetchKantor();
    fetchRole();
    fetchUser();
  }, [token]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    if (
      !formData.id_role ||
      !formData.id_kantor ||
      !formData.nama_lengkap ||
      !formData.telpon ||
      !formData.username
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
    const payload = {
      id_role: formData.id_role,
      id_kantor: formData.id_kantor,
      username: formData.username,
      nama_lengkap: formData.nama_lengkap,
      telpon: formData.telpon,
      is_deleted: 0,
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

      const response = await axios.put(
        `${API_BASE_URL}/user/${detailId}`,
        payload,
        {
          headers: { Authorization: token },
        },
      );

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil diperbarui",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error update data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat memperbarui data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const handleDelete = async () => {
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: `Apakah data User akan dihapus?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    });
    if (result.isConfirmed) {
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
        const response = await axios.delete(
          `${API_BASE_URL}/user/${detailId}`,
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        Swal.fire({
          title: "Berhasil",
          text: "Data user dihapus",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        }).then(() => {
          handleBackClick();
        });
      } catch (error) {
        console.error("Error delete data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menghapus data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
      }
    }
  };

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">Detail Data User</span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-12 mb-3">
        <div className="">
          Klik{" "}
          <button
            className="fw-bold btn btn-link p-0"
            onClick={handleBackClick}
          >
            disini
          </button>{" "}
          untuk kembali ke menu utama User.
        </div>
      </div>
      <div className="col-lg-12">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">Data Diri</span>
          </div>
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_role" className="form-label">
          ROLE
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
            }));
          }}
          placeholder="Pilih Role"
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_kantor" className="form-label">
          KANTOR
        </label>
        <Select
          id="id_kantor"
          options={optionsKantor}
          value={optionsKantor.find(
            (option) => option.value === formData.id_kantor,
          )}
          onChange={(selected) => {
            setSelectedOptionKantor(selected);
            setFormData((prev) => ({
              ...prev,
              id_kantor: selected?.value || null,
            }));
          }}
          placeholder="Pilih Kantor"
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="username" className="form-label">
          USERNAME
        </label>
        <input
          type="text"
          className="form-control"
          placeholder="USERNAME"
          value={formData.username || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nama_lengkap" className="form-label">
          NAMA LENGKAP
        </label>
        <input
          id="nama_lengkap"
          type="text"
          className="form-control"
          placeholder="NAMA LENGKAP"
          value={formData.nama_lengkap || ""}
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
          value={formData.telpon || ""}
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
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="proses" className="form-label">
          Proses
        </label>
        <button className="btn btn-danger w-100" onClick={handleDelete}>
          HAPUS DATA
        </button>
      </div>
      <div className="col-12 mt-4">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">Ganti Password</span>
          </div>
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="old_password" className="form-label">
          PASSWORD LAMA
        </label>
        <input
          type="password"
          id="old_password"
          className="form-control"
          placeholder="MASUKKAN PASSWORD LAMA"
          value={passwordForm.oldPassword}
          onChange={(e) =>
            setPasswordForm((prev) => ({
              ...prev,
              oldPassword: e.target.value,
            }))
          }
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="new_password" className="form-label">
          PASSWORD BARU
        </label>
        <input
          type="password"
          id="new_password"
          className="form-control"
          placeholder="MASUKKAN PASSWORD BARU"
          value={passwordForm.newPassword}
          onChange={(e) =>
            setPasswordForm((prev) => ({
              ...prev,
              newPassword: e.target.value,
            }))
          }
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="confirm_password" className="form-label">
          KONFIRMASI PASSWORD BARU
        </label>
        <input
          type="password"
          id="confirm_password"
          className="form-control"
          placeholder="ULANGI PASSWORD BARU"
          value={passwordForm.confirmPassword}
          onChange={(e) =>
            setPasswordForm((prev) => ({
              ...prev,
              confirmPassword: e.target.value,
            }))
          }
        />
      </div>

      <div className="col-lg-3 col-md-3 col-sm-12 mb-3 d-flex align-items-end">
        <button
          className="btn btn-primary w-100"
          onClick={handleChangePassword}
        >
          GANTI PASSWORD
        </button>
      </div>
    </div>
  );
};

DetailPage.propTypes = {
  detailId: PropTypes.number.isRequired,
  handleBackClick: PropTypes.func.isRequired,
};

export default DetailPage;
