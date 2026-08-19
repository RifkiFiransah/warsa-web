import axios from "axios";
// eslint-disable-next-line no-unused-vars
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
  // eslint-disable-next-line no-unused-vars
  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [optionMaintenance, setOptionMaintenance] = useState([]);
  const [optionNondriver, setOptionNondriver] = useState([]);

  const statusOptions = [
    { value: "REVIEW", label: "REVIEW" },
    { value: "DISETUJUI", label: "DISETUJUI" },
    { value: "TIDAK DISETUJUI", label: "TIDAK DISETUJUI" },
  ];

  const [formData, setFormData] = useState({
    id_maintenance: [],
    id_pemohon: [],
    id_pemberi_persetujuan: "",
    status_pergantian_sparepart: [],
    file_surat_pergantian_sparepart: "",
    path_surat_pergantian_sparepart: "",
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
          id,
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

  const fetchNondriver = async (id, nama_lengkap, status) => {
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
          id,
          nama_lengkap,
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

  const fetchDetailPenggantianSparepart = async (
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
        `${API_BASE_URL}/penggantiansparepart/filtered`,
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
    fetchMaintenance([], [], [], "");
    fetchNondriver([], [], [], [], []);
    fetchDetailPenggantianSparepart([detailId]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, detailId]);

  // useEffect(() => {
  //   if (!formData.id_maintenance) return;
  //   fetchMaintenance([formData.id_maintenance], [], "", ["Aktif"]);
  //   if (!formData.id_pemohon) return;
  //   fetchNondriver([formData.id_pemohon], [], "", ["Aktif"]);
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [formData.id_maintenance]);

  // eslint-disable-next-line no-unused-vars
  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  // eslint-disable-next-line no-unused-vars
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
        await axios.put(
          `${API_BASE_URL}/penggantiansparepart/${item.id}`,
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
        await fetchDetailPenggantianSparepart(detailId);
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
    if (!formData.id_maintenance || !formData.id_pemohon || !formData.id_pemberi_persetujuan || !formData.status_pergantian_sparepart) {
      Swal.fire({
        title: "Peringatan",
        text: "Data Pergantian Sparepart tidak boleh kosong",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }
    console.log("formData", formData);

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

      const url = detailId
        ? `${API_BASE_URL}/penggantiansparepart/${detailId}`
        : `${API_BASE_URL}/penggantiansparepart`;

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
              <span className="menu-header-text fs-6">Detail Data Penggantian Sparepart</span>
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
          untuk kembali ke menu utama Penggantian Sparepart.
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_maintenance" className="form-label">
          Jenis Maintenance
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
          placeholder="Pilih Jenis Maintenance"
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
            }));
          }}
          placeholder="Pilih Pemohon"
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
            }));
          }}
          placeholder="Pilih Pemberi Persetujuan"
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="file_surat_pergantian_sparepart" className="form-label">
          File Surat Pergantian Sparepart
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
        <label htmlFor="status_pergantian_sparepart" className="form-label">
          Status
        </label>
        <Select
          id="status_pergantian_sparepart"
          name="status_pergantian_sparepart"
          options={statusOptions}
          value={
            statusOptions.find((option) => option.value === formData.status_pergantian_sparepart) ||
            statusOptions[0]
          }
          onChange={(selectedOption) => {
            setFormData((prev) => ({ ...prev, status_pergantian_sparepart: selectedOption.value }));
          }}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="preview_file_surat_pergantian_sparepart" className="form-label">
          Preview File Surat Pergantian Sparepart
        </label>
        <button
          className="btn btn-primary w-100"
          onClick={() => {
            setPreviewImage(`${FILE_BASE_URL}${formData.path_surat_pergantian_sparepart}`);
            setPreviewTitle("Preview File Surat Pergantian Sparepart");
            setShowModal(true);
          }}
        >
          Lihat Gambar
        </button>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="proses" className="form-label">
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
