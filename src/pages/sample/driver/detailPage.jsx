import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import Select from "react-select";

const DetailPage = ({ detailId, handleBackClick }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;
  const token = localStorage.getItem("token");
  const [optionsVendor, setOptionsVendor] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);
  const [previewTitle, setPreviewTitle] = useState("");
  const [showModal, setShowModal] = useState(false);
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

  console.log("DETAIL ID :", detailId);

  const fetchDriver = useCallback(
    async (id, id_role, id_vendor, nama_lengkap, status) => {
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
          `${API_BASE_URL}/driver/filtered`,
          {
            id,
            id_role,
            id_vendor,
            nama_lengkap,
            status,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setFormData(response.data.data[0]);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        setFormData(null);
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
    fetchDriver([detailId], [6], [], "", []);
  }, [token, fetchVendor, fetchDriver, detailId]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleDeleteRow = async () => {
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: `Apakah data Driver akan dihapus?`,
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
            didOpen: () => Swal.showLoading(),
          });
        }, 1000);
        const payloadUser = {
          status: "Tidak Aktif",
        };
        const url = `${API_BASE_URL}/user/${formData.id_user}`;
        const method = "put";
        await axios({
          method,
          url,
          data: payloadUser,
          headers: {
            Authorization: token,
          },
        });
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        Swal.fire({
          title: "Berhasil",
          text: "Data driver berhasil dihapus",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        }).then(() => handleBackClick());
      } catch (error) {
        console.error("Error simpan data", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        Swal.fire({
          title: "Gagal",
          text: "Terjadi kesalahan saat menyimpan data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
      }
    }
  };

  const handleSave = async () => {
    const requiredFields = ["username", "id_vendor", "nama_lengkap", "telpon"];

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
    const payload = new FormData();
    payload.append("id_user", formData.id_user);
    payload.append("id_vendor", formData.id_vendor);
    payload.append("vendor", formData.vendor);
    payload.append("nama_lengkap", formData.nama_lengkap);
    payload.append("telpon", formData.telpon);
    if (formData.ktp) payload.append("ktp", formData.ktp);
    if (formData.sim) payload.append("sim", formData.sim);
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
      const url = detailId
        ? `${API_BASE_URL}/driver/update/${detailId}`
        : `${API_BASE_URL}/driver`;
      const method = detailId ? "put" : "post";
      await axios({
        method,
        url,
        data: payload,
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      });
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Berhasil",
        text: detailId
          ? "Data driver berhasil diperbarui"
          : "Data driver berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handleBackClick());
    } catch (error) {
      console.error("Error simpan data", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menyimpan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Detail Data Karyawan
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
            onClick={handleBackClick}
          >
            disini
          </button>{" "}
          untuk kembali ke menu utama Karyawan.
        </div>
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
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nama_lengkap" className="form-label">
          Nama Driver
        </label>
        <input
          type="text"
          className="form-control"
          id="nama_lengkap"
          placeholder="NAMA Karyawan"
          value={formData.nama_lengkap || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="telpon" className="form-label">
          Telpon Driver
        </label>
        <input
          type="text"
          className="form-control"
          id="telpon"
          placeholder="0000000000000"
          value={formData.telpon || ""}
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
          placeholder="0000000000000"
          value={formData.username || ""}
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
        <label htmlFor="proses" className="form-label">
          PREVIEW KTP
        </label>
        <button
          className="btn btn-primary w-100"
          onClick={() => {
            setPreviewImage(`${FILE_BASE_URL}${formData.path_ktp}`);
            setPreviewTitle("Preview KTP");
            setShowModal(true);
          }}
        >
          LIHAT GAMBAR
        </button>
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
          PREVIEW SIM
        </label>
        <button
          className="btn btn-primary w-100"
          onClick={() => {
            setPreviewImage(`${FILE_BASE_URL}${formData.path_sim}`);
            setPreviewTitle("Preview SIM");
            setShowModal(true);
          }}
        >
          LIHAT GAMBAR
        </button>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="preview" className="form-label">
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
        <button className="btn btn-danger w-100" onClick={handleDeleteRow}>
          HAPUS DATA
        </button>
      </div>
      {showModal && (
        <div className="modal fade show" style={{ display: "block" }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h6 className="modal-title">
                  {previewTitle} {formData.nama_lengkap || ""}
                </h6>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowModal(false)}
                ></button>
              </div>
              <div className="modal-body text-center">
                {previewImage && (
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="img-fluid"
                    style={{
                      width: "100%",
                      objectFit: "contain",
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

DetailPage.propTypes = {
  detailId: PropTypes.number.isRequired,
  handleBackClick: PropTypes.func.isRequired,
};

export default DetailPage;
