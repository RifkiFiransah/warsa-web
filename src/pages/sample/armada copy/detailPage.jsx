import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import Select from "react-select";
import { useNavigate } from "react-router-dom";

const DetailPage = ({ detailId, handleBackClick }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;
  const token = localStorage.getItem("token");
  const [previewImage, setPreviewImage] = useState(null);
  const [previewTitle, setPreviewTitle] = useState("");
  const [optionsJenisKendaraan, setOptionsJenisKendaraan] = useState([]);
  const [optionsVendor, setOptionsVendor] = useState([]);
  const [optionsSparepart, setOptionsSparepart] = useState([]);
  const [optionsItemSparepart, setOptionsItemSparepart] = useState([]);
  const [data, setData] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    id_vendor: [],
    id_jenis_kendaraan: null,
    nopol: "",
    file_stnk: "",
    file_kendaraan: "",
    status: null,
    id_sparepart: null,
    id_item_sparepart: null,
    vendor: "",
    jenis_kendaraan: "",
  });

  const statusOptions = [
    { value: "Aktif", label: "AKTIF" },
    { value: "Tidak Aktif", label: "TIDAK AKTIF" },
  ];

  const fetchJenisKendaraan = useCallback(
    async (id, jenis_kendaraan, status) => {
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
            id,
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
    },
    [API_BASE_URL, token, navigate],
  );
  const fetchVendor = useCallback(
    async (id, vendor, status) => {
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
            vendor,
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
  const fetchSparepart = useCallback(
    async (id, sparepart, status) => {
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
    },
    [API_BASE_URL, token, navigate],
  );
  const fetchItemSparepart = useCallback(
    async (id, id_sparepart, sparepart, status) => {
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
            id,
            id_sparepart,
            sparepart,
            status,
          },
          {
            headers: { Authorization: token },
          },
        );
        console.log("Item Sparepart Response:", response.data);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.merk + " - " + data.kode_sparepart,
        }));
        setOptionsItemSparepart(options);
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
    },
    [API_BASE_URL, token, navigate],
  );
  const fetchArmada = useCallback(
    async (
      id = [detailId],
      id_jenis_kendaraan,
      id_vendor,
      nopol,
      file_stnk,
      file_kendaraan,
      status,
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
          `${API_BASE_URL}/kendaraan/filtered`,
          {
            id,
            id_jenis_kendaraan,
            id_vendor,
            nopol,
            file_stnk,
            file_kendaraan,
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
    },
    [API_BASE_URL, token, detailId],
  );
  const fetchDetailArmada = useCallback(
    async (id, id_kendaraan) => {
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
          `${API_BASE_URL}/detailkendaraan/filtered`,
          { id, id_kendaraan },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        console.log("Detail Armada Response:", response.data);
        setData(response.data.data);
      } catch (error) {
        console.error("Error fetching:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
      }
    },
    [API_BASE_URL, token],
  );

  useEffect(() => {
    fetchArmada(detailId);
    fetchVendor([], "", []);
    fetchJenisKendaraan([], "", []);
    fetchSparepart([], [], ["Aktif"]);
    fetchDetailArmada([], detailId);
  }, [
    token,
    detailId,
    fetchArmada,
    fetchVendor,
    fetchJenisKendaraan,
    fetchSparepart,
    fetchDetailArmada,
  ]);

  useEffect(() => {
    if (!formData.id_sparepart) return;

    fetchItemSparepart([], [formData.id_sparepart], "", ["Aktif"]);
  }, [formData.id_sparepart, fetchItemSparepart]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleDeleteDetailKendaraan = async (item) => {
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: `Apakah data Detail Kendaraan akan dihapus?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    });
    if (result.isConfirmed) {
      let loadingTimeout;
      let loadingShown = false;
      const dataDetaikKendaraan = { status: "Tidak Aktif" };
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
          `${API_BASE_URL}/detailkendaraan/update/${item.id}`,
          dataDetaikKendaraan,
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
        await fetchDetailArmada([], detailId);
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
    if (!formData.id_vendor || !formData.nopol) {
      Swal.fire({
        title: "Peringatan",
        text: "Data Kantor dan Nopol tidak boleh kosong",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    const payload = new FormData();
    payload.append("id_vendor", formData.id_vendor);
    payload.append("nopol", formData.nopol);
    payload.append("vendor", formData.vendor);
    payload.append("jenis_kendaraan", formData.jenis_kendaraan);
    payload.append("status", formData.status);
    payload.append("id_jenis_kendaraan", formData.id_jenis_kendaraan);

    if (formData.file_stnk) {
      payload.append("file_stnk", formData.file_stnk);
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
        ? `${API_BASE_URL}/kendaraan/${detailId}`
        : `${API_BASE_URL}/armada`;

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
          ? "Data armada berhasil diperbarui"
          : "Data armada berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handleBackClick());
    } catch (error) {
      console.error("Error stnk dan data", error);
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

  const handleSaveItemSparepart = async () => {
    if (!formData.id_item_sparepart) {
      Swal.fire({
        title: "Peringatan",
        text: "Data Item Sparepart tidak boleh kosong",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    const dataItemSparepart = {
      id_kendaraan: detailId,
      id_item_sparepart: formData.id_item_sparepart,
      status: "Aktif",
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
      await axios.post(`${API_BASE_URL}/detailkendaraan`, dataItemSparepart, {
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
      }).then(() => fetchDetailArmada([], detailId));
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
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">Detail Data Armada</span>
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
          untuk kembali ke menu utama Armada.
        </div>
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
          value={formData.nopol || ""}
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
            setFormData((prev) => ({ ...prev, file_stnk: file }));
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
          Preview STNK
        </label>
        <button
          className="btn btn-primary w-100"
          onClick={() => {
            setPreviewImage(`${FILE_BASE_URL}${formData.path_stnk}`);
            setPreviewTitle("Preview STNK");
            setShowModal(true);
          }}
        >
          Lihat Gambar
        </button>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="proses" className="form-label">
          Preview Kendaraan
        </label>
        <button
          className="btn btn-primary w-100"
          onClick={() => {
            setPreviewImage(`${FILE_BASE_URL}${formData.path_kendaraan}`);
            setPreviewTitle("Preview Kendaraan");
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
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Form Input Detail Armada
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_sparepart" className="form-label">
          Jenis Sparepart
        </label>
        <Select
          id="id_sparepart"
          options={optionsSparepart}
          value={optionsSparepart.find(
            (option) => option.value === formData.id_sparepart,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_sparepart: selected?.value || null,
              sparepart: selected?.label || null,
              id_item_sparepart: null,
            }));
            if (!selected) {
              setOptionsItemSparepart([]);
            }
          }}
          placeholder="Pilih Sparepart"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_item_sparepart" className="form-label">
          Item Sparepart
        </label>
        <Select
          id="id_item_sparepart"
          options={optionsItemSparepart}
          value={
            optionsItemSparepart.find(
              (option) => option.value === formData.id_item_sparepart,
            ) || null
          }
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_item_sparepart: selected?.value || null,
              merk: selected?.label || null,
            }));
          }}
          placeholder={
            formData.id_sparepart
              ? "Pilih Item Sparepart"
              : "Pilih Sparepart dulu"
          }
          isClearable
          isDisabled={!formData.id_sparepart}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="preview" className="form-label">
          Proses
        </label>
        <button
          className="btn btn-primary w-100"
          onClick={handleSaveItemSparepart}
        >
          SIMPAN DATA
        </button>
      </div>

      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start">
            <div className="divider-text">
              <span className="menu-header-text fs-6">Item Detail Armada</span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="table-responsive text-nowrap">
          <table className="table">
            <thead>
              <tr style={{ cursor: "pointer" }}>
                <th style={{ width: "5px" }}>No</th>
                <th>Sparepart</th>
                <th>Merk</th>
                <th>Kode Sparepart</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody className="table-border-bottom-0">
              {data.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>{item.sparepart}</td>
                  <td>{item.merk}</td>
                  <td>{item.kode_sparepart}</td>
                  <td>{item.status}</td>
                  <td className="text-end" style={{ width: "180px" }}>
                    <div className="d-flex justify-content-end gap-2">
                      <button
                        className="btn btn-danger w-100"
                        onClick={() => handleDeleteDetailKendaraan(item)}
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {showModal && (
        <div className="modal fade show" style={{ display: "block" }}>
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header">
                <h6 className="modal-title">
                  {previewTitle} {formData.nopol || ""}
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
                    alt="Foto STNK"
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
