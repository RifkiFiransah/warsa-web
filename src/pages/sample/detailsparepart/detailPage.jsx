import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import Select from "react-select";

const DetailPage = ({ detailId, handleBackClick }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;
  const token = localStorage.getItem("token");
  const [previewImage, setPreviewImage] = useState(null);
  const [previewTitle, setPreviewTitle] = useState("");
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [optionsSparepart, setOptionsSparepart] = useState([]);
  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    id_sparepart: [],
    id_kantor: [],
    merk: "",
    kode_sparepart: "",
    foto_stnk: "",
    path_sparepart: "",
    sparepart: "",
    status: []
  });

  const statusOptions = [
    { value: "Aktif", label: "AKTIF" },
    { value: "Tidak Aktif", label: "TIDAK AKTIF" },
  ];

  const fetchKantor = async (id, kantor, status) => {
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
          id,
          kantor,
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
  };

  const fetchSparepart = async (id, sparepart, status) => {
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
          id,
          sparepart,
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
        navigate("/login");
        return;
      }
    }
  };

  const fetchDetailSparepart = async (
    id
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
        `${API_BASE_URL}/itemsparepart/filtered`,
        {
          id
        },
        {
          headers: { Authorization: token },
        },
      );
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      setFormData(response.data.data[0]);
    } catch (error) {
      console.error("Error fetching:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menampilkan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  useEffect(() => {
    fetchKantor([], "", ["Aktif"]);
    fetchSparepart([], "", ["Aktif"]);
    fetchDetailSparepart([detailId]);
  }, [token, detailId]);

  useEffect(() => {
    if (!formData.id_sparepart) return;
    fetchSparepart([], [formData.id_sparepart], "", ["Aktif"]);
  }, [formData.id_sparepart]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleDeleteDetailSparepart = async (item) => {
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: `Apakah data Detail Sparepart akan dihapus?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    });
    if (result.isConfirmed) {
      let loadingTimeout;
      let loadingShown = false;
      const dataDetailSparepart = { status: "Tidak Aktif" };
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
        const response = await axios.put(
          `${API_BASE_URL}/itemsparepart/update/${item.id}`,
          dataDetailSparepart,
          {
            headers: {
              Authorization: token,
            },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        Swal.fire({
          title: "Berhasil",
          text: "Data berhasil dihapus",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
        setData([]);
        await fetchDetailSparepart([], detailId);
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
    if (!formData.id_sparepart || !formData.id_kantor || !formData.merk || !formData.kode_sparepart) {
      Swal.fire({
        title: "Peringatan",
        text: "Data Sparepart dan Kantor tidak boleh kosong",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }
    console.log("formData", formData);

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

      const url = detailId
        ? `${API_BASE_URL}/itemsparepart/${detailId}`
        : `${API_BASE_URL}/itemsparepart`;

      const method = detailId ? "put" : "post";

      const response = await axios({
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
          ? "Data Sparepart berhasil diperbarui"
          : "Data Sparepart berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handleBackClick());
    } catch (error) {
      console.error("Error Foto dan Data", error);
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
              <span className="menu-header-text fs-6">Detail Data Sparepart</span>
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
          untuk kembali ke menu utama Sparepart.
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_item_sparepart" className="form-label">
          Jenis Sparepart
        </label>
        <Select
          id="id_item_sparepart"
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
            }));
          }}
          placeholder="Pilih Kantor"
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
          value={formData.merk || ""}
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
          value={formData.kode_sparepart || ""}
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
        <label htmlFor="status" className="form-label">
          Status
        </label>
        <Select
          id="status"
          name="status"
          options={statusOptions}
          value={
            statusOptions.find((option) => option.value === formData.status) ||
            statusOptions[0]
          }
          onChange={(selectedOption) => {
            setFormData((prev) => ({ ...prev, status: selectedOption.value }));
          }}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="proses" className="form-label">
          Preview Foto Sparepart
        </label>
        <button
          className="btn btn-primary w-100"
          onClick={() => {
            setPreviewImage(`${FILE_BASE_URL}${formData.path_sparepart}`);
            setPreviewTitle("Preview Foto Sparepart");
            setShowModal(true);
          }}
        >
          Lihat Gambar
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

      {showModal && (
        <div className="modal fade show" style={{ display: "block" }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h6 className="modal-title">
                  {previewTitle} {formData.merk || ""} {formData.kode_sparepart || ""}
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
                    alt="Foto Sparepart"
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
