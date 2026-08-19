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
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [previewImage, setPreviewImage] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    id_role: null,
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

  const fetchNonDriver = useCallback(async () => {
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
          id: [detailId],
          id_kantor: [],
          nama_lengkap: "",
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
  }, [API_BASE_URL, detailId, token, navigate]);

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

  useEffect(() => {
    fetchKantor();
  }, [fetchKantor]);

  useEffect(() => {
    fetchNonDriver(detailId);
  }, [token, detailId, fetchNonDriver]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleDeleteRow = async () => {
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: `Apakah data Kantor akan dihapus?`,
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
          `${API_BASE_URL}/driver/${detailId}`,
          {
            headers: { Authorization: token },
          },
        );
        console.log(response);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        Swal.fire({
          title: "Berhasil",
          text: "Data Driver dihapus",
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
          text: "Terjadi kesalahan saat menghapus data",
          icon: "error",
          timer: 2000,
          showConfirmButton: false,
        });
      }
    }
  };

  const handleSave = async () => {
    if (!formData.id_kantor || !formData.nama_lengkap || !formData.telpon) {
      Swal.fire({
        title: "Peringatan",
        text: "Data Kantor, Nama Driver, dan Telpon tidak boleh kosong",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    const payload = new FormData();
    payload.append("id_kantor", formData.id_kantor);
    payload.append("nama_lengkap", formData.nama_lengkap);
    payload.append("telpon", formData.telpon);

    if (formData.sim) {
      payload.append("sim", formData.sim);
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

      const url = detailId
        ? `${API_BASE_URL}/nondriver/${detailId}`
        : `${API_BASE_URL}/nondriver`;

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
          ? "Data Non Driver berhasil diperbarui"
          : "Data Non Driver berhasil ditambahkan",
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
            }));
          }}
          placeholder="Pilih Kantor"
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nama_lengkap" className="form-label">
          Nama Karyawan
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
          Telpon Karyawan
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
        <label htmlFor="sim" className="form-label">
          KTP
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
          PREVIEW KTP
        </label>
        <button
          className="btn btn-primary w-100"
          onClick={() => {
            setPreviewImage(`${FILE_BASE_URL}${formData.path_ktp}`);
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
                  Preview KTP {formData.nama_lengkap || ""}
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
                    alt="Foto Masuk"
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
