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
  const [showModal, setShowModal] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [previewTitle, setPreviewTitle] = useState("");
  const isPdf = previewFile?.toLowerCase().endsWith(".pdf");
  const [optionsJenisPekerjaan, setOptionsJenisPekerjaan] = useState([]);
  const [optionsMitra, setOptionsMitra] = useState([]);
  const [optionsKantor, setOptionsKantor] = useState([]);
  const [optionsVendor, setOptionsVendor] = useState([]);
  const [data, setData] = useState([]);

  const optionsSatuan = [
    { value: "Ritase", label: "Ritase" },
    { value: "Tonase", label: "Tonase" },
    { value: "Project", label: "Project" },
  ];
  const [formData, setFormData] = useState({
    id_jenis_pekerjaan: null,
    id_mitra: null,
    id_kantor: null,
    nama_pekerjaan: "",
    tanggal_mulai: null,
    estimasi_tanggal_selesai: null,
    tanggal_selesai: null,
    deskripsi: "",
    file_spk: null,
    path_spk: null,
    nomor_spk: null,
    satuan: null,
    harga_satuan: null,
    nominal: null,
    total_tonase: null,
    status: "",
    nama_mitra: "",
    nama_kantor: "",
    jenis_pekerjaan: "",
    sataus: null,
    id_vendor: null,
    deskripsi_detail_pekerjaan: "",
    tarif_tonase: null,
    tarif_ritase: null,
  });

  const statusOptions = [
    { value: "On Going", label: "On Going" },
    { value: "Done", label: "Done" },
    { value: "Dihapus/Dibatalkan", label: "Dihapus/Dibatalkan" },
  ];

  const fetchJenisPekerjaan = useCallback(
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
          `${API_BASE_URL}/jenispekerjaan/filtered`,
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
          label: data.jenis_pekerjaan,
        }));
        setOptionsJenisPekerjaan(options);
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
    [token, API_BASE_URL, navigate],
  );
  const fetchMitra = useCallback(
    async (id, mitra, penanggung_jawab, telpon, status) => {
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
          {
            id,
            mitra,
            penanggung_jawab,
            telpon,
            status,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        if (loadingShown && Swal.isVisible()) Swal.close();
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.mitra,
        }));
        setOptionsMitra(options);
      } catch (error) {
        console.error("Error fetching data:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        if (error.response?.status === 404) {
          setOptionsMitra([]);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [token, API_BASE_URL, navigate],
  );
  const fetchKantor = useCallback(
    async (id, kantor, alamat, status) => {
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
            alamat,
            status,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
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
        if (error.response?.status === 404) {
          setOptionsMitra([]);
        } else if (
          error.response?.status === 401 ||
          error.response?.status === 403
        ) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }
      }
    },
    [token, API_BASE_URL, navigate],
  );

  const fetchPekerjaan = useCallback(
    async (
      id,
      id_jenis_pekerjaan,
      id_mitra,
      id_kantor,
      awal_tanggal_mulai,
      akhir_tanggal_mulai,
      status,
      nama_pekerjaan,
      nomor_spk,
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
          `${API_BASE_URL}/pekerjaan/filtered`,
          {
            id,
            id_jenis_pekerjaan,
            id_mitra,
            id_kantor,
            awal_tanggal_mulai,
            akhir_tanggal_mulai,
            status,
            nama_pekerjaan,
            nomor_spk,
          },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setFormData(response.data.data[0]);
      } catch (error) {
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        if (error.response) {
          // 🔴 ERROR DARI SERVER
          console.group("❌ Fetch Pekerjaan - Server Error");
          console.log("Status      :", error.response.status);
          console.log("Message     :", error.response.data?.message);
          console.log("Response    :", error.response.data);
          console.log("Request Data:", {
            id,
            id_jenis_pekerjaan,
            id_mitra,
            id_kantor,
            awal_tanggal_mulai,
            akhir_tanggal_mulai,
            status,
            nama_pekerjaan,
            nomor_spk,
          });
          console.groupEnd();

          if (error.response.status === 401 || error.response.status === 403) {
            localStorage.removeItem("token");
            navigate("/login");
            return;
          }
        } else if (error.request) {
          // 🟡 REQUEST TERKIRIM TAPI GA ADA RESPONSE
          console.group("⚠️ Fetch Pekerjaan - No Response");
          console.log("Request:", error.request);
          console.groupEnd();
        } else {
          // ⚫ ERROR JS / AXIOS
          console.group("🔥 Fetch Pekerjaan - Client Error");
          console.log("Message:", error.message);
          console.groupEnd();
        }
      }
    },
    [token, API_BASE_URL, navigate],
  );

  const fetchVendor = useCallback(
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
          `${API_BASE_URL}/vendor/filtered`,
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

  const fetchDetailPekerjaan = useCallback(
    async (id = [], id_pekerjaan = [detailId]) => {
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
          `${API_BASE_URL}/detailpekerjaan/filtered`,
          { id, id_pekerjaan },
          {
            headers: { Authorization: token },
          },
        );
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        setData(response.data.data);
      } catch (error) {
        console.error("Error fetching:", error);
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
      }
    },
    [API_BASE_URL, token, detailId],
  );

  useEffect(() => {
    fetchJenisPekerjaan([], "", []);
    fetchMitra([], "", "", "", []);
    fetchKantor([], "", "", []);
    fetchVendor([], "", "", []);
  }, [
    token,
    fetchJenisPekerjaan,
    fetchMitra,
    fetchKantor,
    fetchVendor,
    fetchDetailPekerjaan,
  ]);

  useEffect(() => {
    fetchPekerjaan([detailId], [], [], [], null, null, [], "", "");
    fetchDetailPekerjaan([], [detailId]);
  }, [token, detailId, fetchPekerjaan, fetchDetailPekerjaan]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    const requiredFields = [
      "id_jenis_pekerjaan",
      "id_mitra",
      "id_kantor",
      "nama_pekerjaan",
      "tanggal_mulai",
      "estimasi_tanggal_selesai",
      "tanggal_selesai",
      "deskripsi",
      "satuan",
      "harga_satuan",
      "total_tonase",
      "nominal",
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
    payload.append("id_jenis_pekerjaan", formData.id_jenis_pekerjaan);
    payload.append("jenis_pekerjaan", formData.jenis_pekerjaan);
    payload.append("id_mitra", formData.id_mitra);
    payload.append("nama_mitra", formData.nama_mitra);
    payload.append("id_kantor", formData.id_kantor);
    payload.append("nama_kantor", formData.nama_kantor);
    payload.append("nama_pekerjaan", formData.nama_pekerjaan);
    payload.append("tanggal_mulai", formData.tanggal_mulai);
    payload.append(
      "estimasi_tanggal_selesai",
      formData.estimasi_tanggal_selesai,
    );
    payload.append("tanggal_selesai", formData.tanggal_selesai);
    payload.append("deskripsi", formData.deskripsi);
    payload.append("satuan", formData.satuan);
    payload.append("harga_satuan", formData.harga_satuan);
    payload.append("total_tonase", formData.total_tonase);
    payload.append("nominal", formData.nominal);
    payload.append("nomor_spk", formData.nomor_spk);
    if (formData.file_spk) payload.append("file_spk", formData.file_spk);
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
      const url = detailId
        ? `${API_BASE_URL}/pekerjaan/update/${detailId}`
        : `${API_BASE_URL}/pekerjaan`;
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
          ? "Data pekerjaan berhasil diperbarui"
          : "Data pekerjaan berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handleBackClick());
    } catch (error) {
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      // 🔴 RESPONSE DARI SERVER (4xx / 5xx)
      if (error.response) {
        console.group("❌ Update Pekerjaan - Server Error");
        console.log("Status  :", error.response.status);
        console.log("Message :", error.response.data?.message);
        console.log("Data    :", error.response.data);
        console.groupEnd();

        // auth expired / forbidden
        if (error.response.status === 401 || error.response.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
          return;
        }

        Swal.fire({
          icon: "error",
          title: "Gagal",
          text: error.response.data?.message || "Terjadi kesalahan dari server",
          timer: 2500,
          showConfirmButton: false,
        });

        // 🟡 REQUEST TERKIRIM TAPI GA ADA RESPONSE
      } else if (error.request) {
        console.group("⚠️ Update Pekerjaan - No Response");
        console.log("Request:", error.request);
        console.groupEnd();

        Swal.fire({
          icon: "warning",
          title: "Server Tidak Merespons",
          text: "Periksa koneksi atau coba lagi",
          timer: 2500,
          showConfirmButton: false,
        });

        // ⚫ ERROR DI JS / AXIOS
      } else {
        console.group("🔥 Update Pekerjaan - Client Error");
        console.log("Message:", error.message);
        console.groupEnd();

        Swal.fire({
          icon: "error",
          title: "Error",
          text: error.message,
          timer: 2500,
          showConfirmButton: false,
        });
      }
    }
  };

  const handleSaveDetailPekerjaan = async () => {
    if (!formData.id_vendor) {
      Swal.fire({
        title: "Peringatan",
        text: "Data tidak boleh kosong",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }

    const dataDetailPekerjaan = {
      id_pekerjaan: detailId,
      id_vendor: formData.id_vendor,
      deskripsi: formData.deskripsi_detail_pekerjaan,
      tarif_tonase: formData.tarif_tonase,
      tarif_ritase: formData.tarif_ritase,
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
      await axios.post(`${API_BASE_URL}/detailpekerjaan`, dataDetailPekerjaan, {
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
      }).then(() => fetchDetailPekerjaan([], detailId));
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

  const handleDeleteDetailPekerjaan = async (index) => {
    const row = data[index];
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: `Apakah data Detail Pekerjaan akan dihapus?`,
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
        await axios.delete(`${API_BASE_URL}/detailpekerjaan/delete/${row.id}`, {
          headers: {
            Authorization: token,
          },
        });
        clearTimeout(loadingTimeout);
        if (loadingShown && Swal.isVisible()) Swal.close();
        Swal.fire({
          title: "Berhasil",
          text: "Data berhasil dihapus",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
        await fetchDetailPekerjaan([], detailId);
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

  const handleChangeTable = (index, e) => {
    const { name, value } = e.target;
    const newData = [...data];
    newData[index][name] = value;
    setData(newData);
  };

  const handleChangeTableSelect = (index, field, selected) => {
    const newData = [...data];
    newData[index][field] = selected?.value || null;
    setData(newData);
  };

  const handleSaveEditDetailPekerjaan = async (index) => {
    const row = data[index];
    if (
      !row.id_vendor ||
      !row.deskripsi ||
      !row.tarif_ritase ||
      !row.tarif_tonase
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
      id: row.id,
      id_vendor: row.id_vendor,
      deskripsi: row.deskripsi,
      tarif_ritase: row.tarif_ritase,
      tarif_tonase: row.tarif_tonase,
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
      await axios.put(
        `${API_BASE_URL}/detailpekerjaan/update/${payload.id}`,
        payload,
        {
          headers: { Authorization: token },
        },
      );

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil diperbaharui",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => fetchDetailPekerjaan([], detailId));
    } catch (error) {
      console.error("Error save data:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      Swal.fire({
        title: "Gagal",
        text:
          error?.response?.data?.message ||
          "Terjadi kesalahan saat memperbaharui data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const totalTonaseMuat = data.reduce(
    (acc, item) => acc + (parseFloat(item.tonase_muat_sudah) || 0),
    0,
  );

  const totalTonaseBongkar = data.reduce(
    (acc, item) => acc + (parseFloat(item.tonase_bongkar_sudah) || 0),
    0,
  );

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Detail Data Pekerjaan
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
          untuk kembali ke menu utama Pekerjaan.
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_jenis_pekerjaan" className="form-label">
          Jenis Pekerjaan
        </label>
        <Select
          id="id_jenis_pekerjaan"
          options={optionsJenisPekerjaan}
          value={optionsJenisPekerjaan.find(
            (option) => option.value === formData.id_jenis_pekerjaan,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_jenis_pekerjaan: selected?.value || null,
              jenis_pekerjaan: selected?.label || null,
            }));
          }}
          placeholder="Pilih Jenis Pekerjaan"
        />
      </div>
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
              nama_mitra: selected?.label || null,
            }));
          }}
          placeholder="Pilih Pekerjaan"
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
          placeholder="Pilih Pekerjaan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nama_pekerjaan" className="form-label">
          Nama Pekerjaan
        </label>
        <input
          type="text"
          className="form-control"
          id="nama_pekerjaan"
          placeholder="Nama Pekerjaan"
          value={formData.nama_pekerjaan || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_mulai" className="form-label">
          Tanggal Mulai
        </label>
        <input
          type="date"
          className="form-control"
          id="tanggal_mulai"
          placeholder=""
          value={formData.tanggal_mulai || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_selesai" className="form-label">
          Tanggal Selesai
        </label>
        <input
          type="date"
          className="form-control"
          id="tanggal_selesai"
          placeholder=""
          value={formData.tanggal_selesai || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="estimasi_tanggal_selesai" className="form-label">
          Estimasi Tanggal Selesai
        </label>
        <input
          type="date"
          className="form-control"
          id="estimasi_tanggal_selesai"
          placeholder=""
          value={formData.estimasi_tanggal_selesai || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="deskripsi" className="form-label">
          Deskripsi
        </label>
        <input
          type="text"
          className="form-control"
          id="deskripsi"
          placeholder=""
          value={formData.deskripsi || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nomor_spk" className="form-label">
          Nomor SPK
        </label>
        <input
          type="text"
          className="form-control"
          id="nomor_spk"
          placeholder="Nomor SPK"
          value={formData.nomor_spk || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="file_spk" className="form-label">
          File SPK
        </label>
        <input
          type="file"
          className="form-control"
          id="file_spk"
          onChange={(e) => {
            const file = e.target.files[0];
            setFormData((prev) => ({ ...prev, file_spk: file }));
          }}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="satuan" className="form-label">
          Satuan Pekerjaan
        </label>
        <Select
          id="satuan"
          options={optionsSatuan}
          value={optionsSatuan.find(
            (option) => option.value === formData.satuan,
          )}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              satuan: selected?.value || null,
            }));
          }}
          placeholder="Pilih Satuan Pekerjaan"
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="harga_satuan" className="form-label">
          Harga Satuan
        </label>
        <input
          type="number"
          className="form-control"
          id="harga_satuan"
          placeholder=""
          value={formData.harga_satuan || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="total_tonase" className="form-label">
          Total Tonase
        </label>
        <input
          type="number"
          className="form-control"
          id="total_tonase"
          placeholder=""
          value={formData.total_tonase || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="sisa_tonase" className="form-label">
          Sisa Tonase
        </label>
        <input
          type="number"
          className="form-control"
          id="sisa_tonase"
          value={(
            parseFloat(formData.total_tonase || 0) - totalTonaseMuat
          ).toFixed(2)}
          readOnly
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nominal" className="form-label">
          Nominal
        </label>
        <input
          type="number"
          className="form-control"
          id="nominal"
          placeholder=""
          value={formData.nominal || ""}
          onChange={handleChange}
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
        <label className="form-label">Preview File SPK</label>
        <button
          className="btn btn-primary w-100"
          onClick={() => {
            setPreviewFile(`${FILE_BASE_URL}${formData.path_spk}`);
            setPreviewTitle("Preview SPK");
            setShowModal(true);
          }}
        >
          LIHAT PDF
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
                Form Input Detail Pekerjaan
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_vendor" className="form-label">
          Jenis Vendor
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
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="deskripsi_detail_pekerjaan" className="form-label">
          Detail Pekerjaan
        </label>
        <input
          type="text"
          className="form-control"
          id="deskripsi_detail_pekerjaan"
          placeholder=""
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tarif_tonase" className="form-label">
          Tarif Tonase
        </label>
        <input
          type="number"
          className="form-control"
          id="tarif_tonase"
          placeholder=""
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tarif_ritase" className="form-label">
          Tarif Ritase
        </label>
        <input
          type="number"
          className="form-control"
          id="tarif_ritase"
          placeholder=""
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="preview" className="form-label">
          Proses
        </label>
        <button
          className="btn btn-primary w-100"
          onClick={handleSaveDetailPekerjaan}
        >
          SIMPAN DATA
        </button>
      </div>

      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Item Detail Pekerjaan
              </span>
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
                <th>Vendor</th>
                <th>Deskripsi</th>
                <th>Tarif Ritase</th>
                <th>Tarif Tonase</th>
                <th></th>
                <th></th>
              </tr>
            </thead>
            <tbody className="table-border-bottom-0">
              {data.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td style={{ minWidth: "250px" }}>
                    <Select
                      options={optionsVendor}
                      value={optionsVendor.find(
                        (opt) => opt.value === item.id_vendor,
                      )}
                      onChange={(selected) =>
                        handleChangeTableSelect(index, "id_vendor", selected)
                      }
                      placeholder="Pilih Vendor"
                    />
                  </td>

                  <td>
                    <input
                      name="deskripsi"
                      value={item.deskripsi}
                      className="form-control"
                      onChange={(e) => handleChangeTable(index, e)}
                    />
                  </td>
                  <td>
                    <input
                      name="tarif_ritase"
                      value={item.tarif_ritase}
                      className="form-control"
                      onChange={(e) => handleChangeTable(index, e)}
                    />
                  </td>
                  <td>
                    <input
                      name="tarif_tonase"
                      value={item.tarif_tonase}
                      className="form-control"
                      onChange={(e) => handleChangeTable(index, e)}
                    />
                  </td>
                  <td className="text-end" style={{ width: "180px" }}>
                    <div className="d-flex justify-content-end gap-2">
                      <button
                        className="btn btn-primary w-100"
                        onClick={() => handleSaveEditDetailPekerjaan(index)}
                      >
                        SIMPAN
                      </button>
                    </div>
                  </td>
                  <td className="text-end" style={{ width: "180px" }}>
                    <div className="d-flex justify-content-end gap-2">
                      <button
                        className="btn btn-danger w-100"
                        onClick={() => handleDeleteDetailPekerjaan(index)}
                      >
                        HAPUS DATA
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Riwayat Detail Pekerjaan
              </span>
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
                <th>Deskripsi</th>
                <th>Tonase Dimuat</th>
                <th>Tonase Diongkar</th>
              </tr>
            </thead>
            <tbody className="table-border-bottom-0">
              {data.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>
                    {item.vendor} Pekerjaan {item.deskripsi}
                  </td>
                  <td>{item.tonase_muat_sudah.toLocaleString("id-ID")}</td>
                  <td>{item.tonase_bongkar_sudah.toLocaleString("id-ID")}</td>
                </tr>
              ))}
              <tr>
                <td colSpan={2} className="text-center fw-bold">
                  TOTAL
                </td>
                <td className="fw-bold">
                  {totalTonaseMuat.toLocaleString("id-ID")}
                </td>
                <td className="fw-bold">
                  {totalTonaseBongkar.toLocaleString("id-ID")}
                </td>
              </tr>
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

              <div className="modal-body" style={{ height: "80vh" }}>
                {isPdf ? (
                  <iframe
                    src={previewFile}
                    title="PDF Preview"
                    width="100%"
                    height="100%"
                    style={{ border: "none" }}
                  />
                ) : (
                  <img
                    src={previewFile}
                    alt="Preview"
                    className="img-fluid"
                    style={{
                      width: "100%",
                      height: "100%",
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
