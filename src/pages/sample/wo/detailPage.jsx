import axios from "axios";
import PropTypes from "prop-types";
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Select from "react-select";
import Swal from "sweetalert2";

const DetailPage = ({ detailId, handleBackClick }) => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;
  const token = localStorage.getItem("token");

  const [optionsPekerjaan, setOptionsPekerjaan] = useState([]);
  const [optionsDetailPekerjaan, setOptionsDetailPekerjaan] = useState([]);
  const [optionsDriver, setOptionsDriver] = useState([]);
  const [optionsKendaraan, setOptionsKendaraan] = useState([]);
  const [jenisPekerjaan, setJenisPekerjaan] = useState("");
  const [tarifTonase, setTarifTonase] = useState(0);
  const [isTonaseValid, setIsTonaseValid] = useState(true);
  const [dataMuat, setDataMuat] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [previewFile, setPreviewFile] = useState(null);
  const [previewTitle, setPreviewTitle] = useState("");
  const isPdf = previewFile?.toLowerCase().endsWith(".pdf");
  const [editingMuatId, setEditingMuatId] = useState(null);
  const [dataBongkar, setDataBongkar] = useState([]);
  const [editingBongkarId, setEditingBongkarId] = useState(null);

  const [formData, setFormData] = useState({
    nomor_wo: "",
    id_pekerjaan: null,
    id_detail_pekerjaan: null,
    tanggal_wo: "",
    kantor: "",
    id_driver: null,
    id_kendaraan: null,
    id_vendor: null,
    muatan: "",
    km_isi: 0,
    km_kosong: 0,
    gaji_driver: 0,
    tol: 0,
    lain_lain: 0,
    keterangan_lain_lain: "",
    tonase_total: 0, // Pastikan defaultnya 0
    tarif_total: 0,
    status_dokumen: "",
    status_wo: "",
    status_pembayaran: "",
    status_invoice: "",
    rute: "",
  });

  const optionsStatusDokumen = [
    { value: "BELUM KEMBALI", label: "BELUM KEMBALI" },
    { value: "SUDAH KEMBALI", label: "SUDAH KEMBALI" },
  ];
  const optionsStatusWO = [
    { value: "ON GOING", label: "ON GOING" },
    { value: "DONE", label: "DONE" },
    { value: "CANCEL", label: "CANCEL" },
  ];
  const optionsStatusPembayaran = [
    { value: "BELUM TRANSFER", label: "BELUM TRANSFER" },
    { value: "SUDAH TRANSFER", label: "SUDAH TRANSFER" },
  ];
  const optionsStatusInvoice = [
    { value: "BELUM DITAGIHKAN", label: "BELUM DITAGIHKAN" },
    { value: "SUDAH DITAGIHKAN", label: "SUDAH DITAGIHKAN" },
    { value: "SUDAH DIBAYAR", label: "SUDAH DIBAYAR" },
  ];
  const optionsKabupatenKota = [
    { value: "3212", label: "Kabupaten Indramayu" },
    { value: "3206", label: "Kabupaten Tasikmalaya" },
    { value: "3278", label: "Kota Tasikmalaya" },
  ];
  const optionsShareLokasi = [
    {
      value: "https://maps.app.goo.gl/LkcJnsKqgQ9DgWGB7",
      label: "CV Sandy Jaya Indramayu",
    },
    {
      value: "https://maps.app.goo.gl/pz4jVU9t6EAEg7QH6",
      label: "Kompleks Pergudangan Linggajaya Tasikmalaya",
    },
  ];

  const optionsStatusMuatan = [
    { value: "Belum", label: "Belum" },
    { value: "Sudah", label: "Sudah" },
  ];

  const [formMuat, setFormMuat] = useState({
    id_wo: detailId,
    tanggal_muat: "",
    id_kabupaten_kota: null,
    sharelock_muat: "",
    detail_lokasi_muat: "",
    tonase: "",
    tarif_muat: "",
    total_tarif_muat: "",
    status: "Belum",
  });

  const [isTonaseBongkarValid, setIsTonaseBongkarValid] = useState(true);
  const [formBongkar, setFormBongkar] = useState({
    id_wo: detailId,
    tanggal_bongkar: "",
    id_kabupaten_kota: null,
    sharelock_bongkar: "",
    detail_lokasi_bongkar: "",
    tonase: "",
    tarif_bongkar: "",
    total_tarif_bongkar: "",
    status: "Belum",
  });

  const fetchPekerjaan = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/pekerjaan/filtered`,
        { paginate: false },
        {
          headers: { Authorization: token },
        },
      );
      const options = response.data.data.map((data) => ({
        value: data.id,
        label: `${data.nama_pekerjaan} (${data.nomor_spk})`,
      }));
      setOptionsPekerjaan(options);
    } catch (error) {
      console.error("Error fetching pekerjaan:", error);
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    }
  }, [API_BASE_URL, token, navigate]);

  const fetchDetailPekerjaan = useCallback(
    async (id, id_pekerjaan) => {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/detailpekerjaan/filtered`,
          {
            id,
            id_pekerjaan,
            paginate: false,
          },
          {
            headers: { Authorization: token },
          },
        );
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.deskripsi,
          jenis_pekerjaan: data.jenis_pekerjaan,
          tarif_tonase: data.tarif_tonase,
          id_vendor: data.id_vendor,
        }));
        setOptionsDetailPekerjaan(options);
      } catch (error) {
        console.error("Error fetching detail pekerjaan:", error);
        setOptionsDetailPekerjaan([]);
        if (error.response?.status === 401 || error.response?.status === 403) {
          localStorage.removeItem("token");
          navigate("/login");
        }
      }
    },
    [API_BASE_URL, token, navigate],
  );

  const fetchMuat = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/muat/filtered`,
        { id_wo: detailId, paginate: false },
        { headers: { Authorization: token } },
      );
      setDataMuat(response.data.data);
    } catch (error) {
      console.error("Error fetching muat:", error);
    }
  }, [API_BASE_URL, token, detailId]);

  const fetchBongkar = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/bongkar/filtered`,
        { id_wo: detailId, paginate: false },
        { headers: { Authorization: token } },
      );
      setDataBongkar(response.data.data);
    } catch (error) {
      console.error("Error fetching bongkar:", error);
    }
  }, [API_BASE_URL, token, detailId]);

  const fetchDriver = useCallback(
    async (id, id_role, id_vendor, nama_lengkap) => {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/driver/filtered`,
          {
            id,
            id_role,
            id_vendor,
            nama_lengkap,
            paginate: false,
          },
          {
            headers: { Authorization: token },
          },
        );
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.nama_lengkap,
        }));
        setOptionsDriver(options);
      } catch (error) {
        console.error("Error fetching driver:", error);
        setOptionsDriver([]);
      }
    },
    [API_BASE_URL, token],
  );

  const fetchKendaraan = useCallback(
    async (id, nopol, id_jenis_kendaraan, id_vendor, status) => {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/kendaraan/filtered`,
          {
            id,
            nopol,
            id_jenis_kendaraan,
            id_vendor,
            status,
            paginate: false,
          },
          {
            headers: { Authorization: token },
          },
        );
        const options = response.data.data.map((data) => ({
          value: data.id,
          label: data.nopol,
        }));
        setOptionsKendaraan(options);
      } catch (error) {
        console.error("Error fetching kendaraan:", error);
        setOptionsKendaraan([]);
      }
    },
    [API_BASE_URL, token],
  );

  const fetchWO = useCallback(async () => {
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
        `${API_BASE_URL}/wo/filtered`,
        {
          id: [detailId],
          paginate: false,
        },
        {
          headers: { Authorization: token },
        },
      );

      console.log("WO Detail Response:", response.data);

      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();

      if (response.data.data && response.data.data.length > 0) {
        const data = response.data.data[0];
        setFormData((prev) => ({
          ...prev,
          ...data,
        }));
      }

      console.log("Fetch WO Detail:", response.data.data);
    } catch (error) {
      console.error("Error fetching WO:", error);
      clearTimeout(loadingTimeout);
      if (loadingShown && Swal.isVisible()) Swal.close();
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        navigate("/login");
      }
    }
  }, [API_BASE_URL, token, detailId, navigate]);

  // Load initial data
  useEffect(() => {
    fetchPekerjaan();
    fetchWO();
    fetchMuat();
    fetchBongkar();
  }, [fetchPekerjaan, fetchWO, fetchMuat, fetchBongkar]);

  // Load detail pekerjaan when pekerjaan changes
  useEffect(() => {
    if (formData.id_pekerjaan) {
      fetchDetailPekerjaan([], [formData.id_pekerjaan]);
    } else {
      setOptionsDetailPekerjaan([]);
    }
  }, [formData.id_pekerjaan, fetchDetailPekerjaan]);

  // Determine vendor from detail pekerjaan
  useEffect(() => {
    if (formData.id_detail_pekerjaan && optionsDetailPekerjaan.length > 0) {
      const selected = optionsDetailPekerjaan.find(
        (opt) => opt.value === formData.id_detail_pekerjaan,
      );
      if (selected) {
        // Only update if different to avoid loop
        if (selected.id_vendor !== formData.id_vendor) {
          setFormData((prev) => ({
            ...prev,
            id_vendor: selected.id_vendor,
          }));
        }
        setJenisPekerjaan(selected.jenis_pekerjaan || "");
        setTarifTonase(selected.tarif_tonase || 0);
      }
    }
  }, [
    formData.id_detail_pekerjaan,
    optionsDetailPekerjaan,
    formData.id_vendor,
  ]);

  // Load drivers and vehicles based on vendor
  useEffect(() => {
    const vendorFilter = formData.id_vendor ? [formData.id_vendor] : [];
    fetchDriver([], [6], vendorFilter, "");
    fetchKendaraan([], "", [], vendorFilter, []);
  }, [fetchDriver, fetchKendaraan, formData.id_vendor]);

  // Calculate total tariff
  useEffect(() => {
    if (formData.tonase_total && tarifTonase) {
      const total = parseFloat(formData.tonase_total) * parseFloat(tarifTonase);
      setFormData((prev) => ({ ...prev, tarif_total: total }));
    }
  }, [formData.tonase_total, tarifTonase]);

  useEffect(() => {
    if (formMuat.tonase && formMuat.tarif_muat) {
      const total =
        parseFloat(formMuat.tonase) * parseFloat(formMuat.tarif_muat);
      setFormMuat((prev) => ({ ...prev, total_tarif_muat: total }));
    } else {
      setFormMuat((prev) => ({ ...prev, total_tarif_muat: "" }));
    }
  }, [formMuat.tonase, formMuat.tarif_muat]);

  useEffect(() => {
    const currentTotal = dataMuat.reduce(
      (acc, item) => acc + parseFloat(item.tonase || 0),
      0,
    );

    // Jika sedang edit, kurangi tonase item yang sedang diedit dari total saat ini
    const adjustedTotal = editingMuatId
      ? currentTotal -
        parseFloat(
          dataMuat.find((item) => item.id === editingMuatId)?.tonase || 0,
        )
      : currentTotal;

    const inputTonase = parseFloat(formMuat.tonase || 0);
    const maxTonase = parseFloat(formData.tonase_total || 0);

    if (
      maxTonase > 0 &&
      inputTonase > 0 &&
      adjustedTotal + inputTonase > maxTonase
    ) {
      setIsTonaseValid(false);
    } else {
      setIsTonaseValid(true);
    }
  }, [formMuat.tonase, dataMuat, formData.tonase_total, editingMuatId]);

  useEffect(() => {
    if (formBongkar.tonase && formBongkar.tarif_bongkar) {
      const total =
        parseFloat(formBongkar.tonase) * parseFloat(formBongkar.tarif_bongkar);
      setFormBongkar((prev) => ({ ...prev, total_tarif_bongkar: total }));
    } else {
      setFormBongkar((prev) => ({ ...prev, total_tarif_bongkar: "" }));
    }
  }, [formBongkar.tonase, formBongkar.tarif_bongkar]);

  useEffect(() => {
    const currentTotal = dataBongkar.reduce(
      (acc, item) => acc + parseFloat(item.tonase || 0),
      0,
    );

    const adjustedTotal = editingBongkarId
      ? currentTotal -
        parseFloat(
          dataBongkar.find((item) => item.id === editingBongkarId)?.tonase || 0,
        )
      : currentTotal;

    const inputTonase = parseFloat(formBongkar.tonase || 0);
    const maxTonase = parseFloat(formData.tonase_total || 0);

    if (
      maxTonase > 0 &&
      inputTonase > 0 &&
      adjustedTotal + inputTonase > maxTonase
    ) {
      setIsTonaseBongkarValid(false);
    } else {
      setIsTonaseBongkarValid(true);
    }
  }, [
    formBongkar.tonase,
    dataBongkar,
    formData.tonase_total,
    editingBongkarId,
  ]);

  const handleChange = (e) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSave = async () => {
    // Basic validation
    const requiredFields = [
      "nomor_wo",
      "id_detail_pekerjaan",
      "tanggal_wo",
      "id_driver",
      "id_kendaraan",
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

    const payload = {
      nomor_wo: formData.nomor_wo,
      id_detail_pekerjaan: formData.id_detail_pekerjaan,
      tanggal_wo: formData.tanggal_wo,
      id_driver: formData.id_driver,
      id_kendaraan: formData.id_kendaraan,
      muatan: formData.muatan,
      km_isi: formData.km_isi || 0,
      km_kosong: formData.km_kosong || 0,
      gaji_driver: formData.gaji_driver || 0,
      tol: formData.tol || 0,
      lain_lain: formData.lain_lain || 0,
      keterangan_lain_lain: formData.keterangan_lain_lain,
      tonase_total: formData.tonase_total || 0,
      tarif_total: formData.tarif_total || 0,
      status_dokumen: formData.status_dokumen,
      status_wo: formData.status_wo,
      status_pembayaran: formData.status_pembayaran,
      status_invoice: formData.status_invoice,
      rute: formData.rute,
    };

    try {
      Swal.fire({
        title: "Mohon tunggu...",
        text: "Sedang memproses data",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      await axios.put(`${API_BASE_URL}/wo/update/${detailId}`, payload, {
        headers: {
          Authorization: token,
        },
      });

      Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil diperbarui",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      }).then(() => handleBackClick());
    } catch (error) {
      console.error("Error update data:", error);
      Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat memperbarui data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const handleSaveMuat = async () => {
    if (!formMuat.id_kabupaten_kota || !formMuat.tanggal_muat) {
      Swal.fire({
        title: "Peringatan",
        text: "Data Kabupaten/Kota dan Tanggal Muat wajib diisi",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }
    const currentTotal = dataMuat.reduce(
      (acc, item) => acc + parseFloat(item.tonase || 0),
      0,
    );

    const adjustedTotal = editingMuatId
      ? currentTotal -
        parseFloat(
          dataMuat.find((item) => item.id === editingMuatId)?.tonase || 0,
        )
      : currentTotal;

    const inputTonase = parseFloat(formMuat.tonase || 0);
    const maxTonase = parseFloat(formData.tonase_total || 0);

    if (maxTonase > 0 && adjustedTotal + inputTonase > maxTonase) {
      Swal.fire({
        title: "Peringatan",
        text: `Total tonase melebihi batas! Sudah terisi: ${adjustedTotal}, Input: ${inputTonase}, Batas: ${maxTonase}`,
        icon: "warning",
        timer: 3000,
        showConfirmButton: false,
      });
      return;
    }

    try {
      Swal.fire({
        title: "Mohon tunggu...",
        text: "Sedang memproses data",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      if (editingMuatId) {
        await axios.put(
          `${API_BASE_URL}/muat/update/${editingMuatId}`,
          formMuat,
          {
            headers: { Authorization: token },
          },
        );
      } else {
        await axios.post(`${API_BASE_URL}/muat`, formMuat, {
          headers: { Authorization: token },
        });
      }

      Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: editingMuatId
          ? "Data muatan berhasil diperbarui"
          : "Data muatan berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });
      fetchMuat();
      handleCancelEditMuat(); // Reset form
    } catch (error) {
      console.error("Error save muat:", error);
      Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menyimpan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const handleEditMuat = (item) => {
    setEditingMuatId(item.id);
    setFormMuat({
      id_wo: detailId,
      tanggal_muat: item.tanggal_muat,
      id_kabupaten_kota: String(item.id_kabupaten_kota), // Pastikan tipe string agar terbaca Select
      sharelock_muat: item.sharelock_muat,
      detail_lokasi_muat: item.detail_lokasi_muat,
      tonase: item.tonase,
      tarif_muat: item.tarif_muat,
      total_tarif_muat: item.total_tarif_muat,
      status: item.status,
    });
  };

  const handleCancelEditMuat = () => {
    setEditingMuatId(null);
    setFormMuat((prev) => ({
      ...prev,
      tanggal_muat: "",
      id_kabupaten_kota: null,
      sharelock_muat: "",
      detail_lokasi_muat: "",
      tonase: "",
      tarif_muat: "",
      total_tarif_muat: "",
      status: "Belum",
    }));
  };

  const handleDeleteMuat = async (id) => {
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: "Apakah data muatan ini akan dihapus?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      try {
        Swal.fire({
          title: "Mohon tunggu...",
          didOpen: () => Swal.showLoading(),
        });

        await axios.delete(`${API_BASE_URL}/muat/delete/${id}`, {
          headers: { Authorization: token },
        });
        Swal.close();
        Swal.fire({
          title: "Berhasil",
          text: "Data berhasil dihapus",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
        fetchMuat();
      } catch (error) {
        console.error("Error delete muat:", error);
        Swal.close();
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

  const handleSaveBongkar = async () => {
    if (!formBongkar.id_kabupaten_kota || !formBongkar.tanggal_bongkar) {
      Swal.fire({
        title: "Peringatan",
        text: "Data Kabupaten/Kota dan Tanggal Bongkar wajib diisi",
        icon: "warning",
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }
    const currentTotal = dataBongkar.reduce(
      (acc, item) => acc + parseFloat(item.tonase || 0),
      0,
    );

    const adjustedTotal = editingBongkarId
      ? currentTotal -
        parseFloat(
          dataBongkar.find((item) => item.id === editingBongkarId)?.tonase || 0,
        )
      : currentTotal;

    const inputTonase = parseFloat(formBongkar.tonase || 0);
    const maxTonase = parseFloat(formData.tonase_total || 0);

    if (maxTonase > 0 && adjustedTotal + inputTonase > maxTonase) {
      Swal.fire({
        title: "Peringatan",
        text: `Total tonase melebihi batas! Sudah terisi: ${adjustedTotal}, Input: ${inputTonase}, Batas: ${maxTonase}`,
        icon: "warning",
        timer: 3000,
        showConfirmButton: false,
      });
      return;
    }

    try {
      Swal.fire({
        title: "Mohon tunggu...",
        text: "Sedang memproses data",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      if (editingBongkarId) {
        await axios.put(
          `${API_BASE_URL}/bongkar/update/${editingBongkarId}`,
          formBongkar,
          {
            headers: { Authorization: token },
          },
        );
      } else {
        await axios.post(`${API_BASE_URL}/bongkar`, formBongkar, {
          headers: { Authorization: token },
        });
      }

      Swal.close();

      Swal.fire({
        title: "Berhasil",
        text: editingBongkarId
          ? "Data bongkar berhasil diperbarui"
          : "Data bongkar berhasil ditambahkan",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });
      fetchBongkar();
      handleCancelEditBongkar();
    } catch (error) {
      console.error("Error save bongkar:", error);
      Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Terjadi kesalahan saat menyimpan data",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const handleEditBongkar = (item) => {
    setEditingBongkarId(item.id);
    setFormBongkar({
      id_wo: detailId,
      tanggal_bongkar: item.tanggal_bongkar,
      id_kabupaten_kota: String(item.id_kabupaten_kota),
      sharelock_bongkar: item.sharelock_bongkar,
      detail_lokasi_bongkar: item.detail_lokasi_bongkar,
      tonase: item.tonase,
      tarif_bongkar: item.tarif_bongkar,
      total_tarif_bongkar: item.total_tarif_bongkar,
      status: item.status,
    });
  };

  const handleCancelEditBongkar = () => {
    setEditingBongkarId(null);
    setFormBongkar((prev) => ({
      ...prev,
      tanggal_bongkar: "",
      id_kabupaten_kota: null,
      sharelock_bongkar: "",
      detail_lokasi_bongkar: "",
      tonase: "",
      tarif_bongkar: "",
      total_tarif_bongkar: "",
      status: "Belum",
    }));
  };

  const handleDeleteBongkar = async (id) => {
    const result = await Swal.fire({
      title: "Konfirmasi",
      text: "Apakah data bongkar ini akan dihapus?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Hapus",
      cancelButtonText: "Batal",
    });

    if (result.isConfirmed) {
      try {
        Swal.fire({
          title: "Mohon tunggu...",
          didOpen: () => Swal.showLoading(),
        });

        await axios.delete(`${API_BASE_URL}/bongkar/delete/${id}`, {
          headers: { Authorization: token },
        });
        Swal.close();
        Swal.fire({
          title: "Berhasil",
          text: "Data berhasil dihapus",
          icon: "success",
          timer: 2000,
          showConfirmButton: false,
        });
        fetchBongkar();
      } catch (error) {
        console.error("Error delete bongkar:", error);
        Swal.close();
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

  const handlePreview = (path, title) => {
    setPreviewFile(`${FILE_BASE_URL}${path}`);
    setPreviewTitle(title);
    setShowModal(true);
  };

  // State untuk Modal Upload
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedMuat, setSelectedMuat] = useState(null);
  const [uploadFiles, setUploadFiles] = useState({
    file_sampai_muat: null,
    file_muat: null,
    file_sj_muat: null,
    file_nota_timbang: null,
  });

  const [showUploadBongkarModal, setShowUploadBongkarModal] = useState(false);
  const [selectedBongkar, setSelectedBongkar] = useState(null);
  const [uploadFilesBongkar, setUploadFilesBongkar] = useState({
    file_sampai_bongkar: null,
    file_bongkar: null,
    file_sj_bongkar: null,
    file_nota_timbang_bongkar: null,
  });

  const handleOpenUpload = (item) => {
    setSelectedMuat(item);
    setUploadFiles({
      file_sampai_muat: null,
      file_muat: null,
      file_sj_muat: null,
      file_nota_timbang: null,
    });
    setShowUploadModal(true);
  };

  const handleOpenUploadBongkar = (item) => {
    setSelectedBongkar(item);
    setUploadFilesBongkar({
      file_sampai_bongkar: null,
      file_bongkar: null,
      file_sj_bongkar: null,
      file_nota_timbang_bongkar: null,
    });
    setShowUploadBongkarModal(true);
  };

  const handleSaveUpload = async () => {
    const payload = new FormData();
    payload.append("id", selectedMuat.id);
    payload.append("id_wo", detailId);
    payload.append("jenis_pekerjaan", formData.jenis_pekerjaan || "");
    payload.append("mitra", formData.mitra || "");
    payload.append("nama_pekerjaan", formData.nama_pekerjaan || "");
    payload.append("kantor", formData.kantor || "");
    payload.append("tanggal_muat", selectedMuat.tanggal_muat || "");
    payload.append("nomor_wo", formData.nomor_wo || "");
    payload.append("muat", formData.muatan || "");
    payload.append("id_kabupaten_kota", selectedMuat.id_kabupaten_kota || "");
    payload.append("detail_lokasi_muat", selectedMuat.detail_lokasi_muat || "");
    payload.append("sharelock_muat", selectedMuat.sharelock_muat || "");
    payload.append("tonase", selectedMuat.tonase || 0);
    payload.append("tarif_muat", selectedMuat.tarif_muat || 0);
    payload.append("total_tarif_muat", selectedMuat.total_tarif_muat || 0);
    payload.append("status", selectedMuat.status || "Belum");
    if (uploadFiles.file_sampai_muat)
      payload.append("file_sampai_muat", uploadFiles.file_sampai_muat);
    if (uploadFiles.file_muat)
      payload.append("file_muat", uploadFiles.file_muat);
    if (uploadFiles.file_sj_muat)
      payload.append("file_sj_muat", uploadFiles.file_sj_muat);
    if (uploadFiles.file_nota_timbang)
      payload.append("file_nota_timbang", uploadFiles.file_nota_timbang);

    for (let pair of payload.entries()) {
      console.log(pair[0] + ": ", pair[1]);
    }

    try {
      Swal.fire({
        title: "Mohon tunggu...",
        text: "Sedang mengupload dokumen",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      // Asumsi endpoint update support partial update via POST/PUT
      await axios.put(
        `${API_BASE_URL}/muat/update/${selectedMuat.id}`,
        payload,
        {
          headers: {
            Authorization: token,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      Swal.close();
      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil diupload",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });
      setShowUploadModal(false);
      fetchMuat();
    } catch (error) {
      console.error("Error upload docs:", error);
      Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Data gagal diupload",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const handleSaveUploadBongkar = async () => {
    const payload = new FormData();
    payload.append("id", selectedBongkar.id);
    payload.append("id_wo", detailId);
    payload.append("jenis_pekerjaan", formData.jenis_pekerjaan || "");
    payload.append("mitra", formData.mitra || "");
    payload.append("nama_pekerjaan", formData.nama_pekerjaan || "");
    payload.append("kantor", formData.kantor || "");
    payload.append("tanggal_bongkar", selectedBongkar.tanggal_bongkar || "");
    payload.append("nomor_wo", formData.nomor_wo || "");
    payload.append("muat", formData.muatan || "");
    payload.append(
      "id_kabupaten_kota",
      selectedBongkar.id_kabupaten_kota || "",
    );
    payload.append(
      "detail_lokasi_bongkar",
      selectedBongkar.detail_lokasi_bongkar || "",
    );
    payload.append(
      "sharelock_bongkar",
      selectedBongkar.sharelock_bongkar || "",
    );
    payload.append("tonase", selectedBongkar.tonase || 0);
    payload.append("tarif_bongkar", selectedBongkar.tarif_bongkar || 0);
    payload.append(
      "total_tarif_bongkar",
      selectedBongkar.total_tarif_bongkar || 0,
    );
    payload.append("status", selectedBongkar.status || "Belum");
    if (uploadFilesBongkar.file_sampai_bongkar)
      payload.append(
        "file_sampai_bongkar",
        uploadFilesBongkar.file_sampai_bongkar,
      );
    if (uploadFilesBongkar.file_bongkar)
      payload.append("file_bongkar", uploadFilesBongkar.file_bongkar);
    if (uploadFilesBongkar.file_sj_bongkar)
      payload.append("file_sj_bongkar", uploadFilesBongkar.file_sj_bongkar);
    if (uploadFilesBongkar.file_nota_timbang_bongkar)
      payload.append(
        "file_nota_timbang_bongkar",
        uploadFilesBongkar.file_nota_timbang_bongkar,
      );

    try {
      Swal.fire({
        title: "Mohon tunggu...",
        text: "Sedang mengupload dokumen",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      await axios.put(
        `${API_BASE_URL}/bongkar/update/${selectedBongkar.id}`,
        payload,
        {
          headers: {
            Authorization: token,
            "Content-Type": "multipart/form-data",
          },
        },
      );

      Swal.close();
      Swal.fire({
        title: "Berhasil",
        text: "Data berhasil diupload",
        icon: "success",
        timer: 2000,
        showConfirmButton: false,
      });
      setShowUploadBongkarModal(false);
      fetchBongkar();
    } catch (error) {
      console.error("Error upload docs:", error);
      Swal.close();
      Swal.fire({
        title: "Gagal",
        text: "Data gagal diupload",
        icon: "error",
        timer: 2000,
        showConfirmButton: false,
      });
    }
  };

  const formatTanggalID = (tanggal) => {
    if (!tanggal) return "-";
    const date = new Date(tanggal);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  const totalTonase = dataMuat.reduce(
    (acc, item) => acc + (parseFloat(item.tonase) || 0),
    0,
  );
  const totalBiaya = dataMuat.reduce(
    (acc, item) => acc + (parseFloat(item.total_tarif_muat) || 0),
    0,
  );

  const totalTonaseBongkar = dataBongkar.reduce(
    (acc, item) => acc + (parseFloat(item.tonase) || 0),
    0,
  );

  const totalBiayaBongkar = dataBongkar.reduce(
    (acc, item) => acc + (parseFloat(item.total_tarif_bongkar) || 0),
    0,
  );

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Detail Data Working Order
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
          untuk kembali ke menu utama Working Order.
        </div>
      </div>
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Data Detail working Order
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="nomor_wo" className="form-label">
          Nomor WO
        </label>
        <input
          type="text"
          className="form-control"
          id="nomor_wo"
          value={formData.nomor_wo || ""}
          disabled
          readOnly
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_pekerjaan" className="form-label">
          Pekerjaan
        </label>
        <Select
          id="id_pekerjaan"
          options={optionsPekerjaan}
          value={
            optionsPekerjaan.find(
              (opt) => opt.value === formData.id_pekerjaan,
            ) || null
          }
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_pekerjaan: selected?.value || null,
              id_detail_pekerjaan: null,
              id_vendor: null,
              id_driver: null,
              id_kendaraan: null,
            }));
            setJenisPekerjaan("");
            setTarifTonase(0);
          }}
          placeholder="Pilih Pekerjaan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_detail_pekerjaan" className="form-label">
          Detail Pekerjaan
        </label>
        <Select
          id="id_detail_pekerjaan"
          options={optionsDetailPekerjaan}
          value={
            optionsDetailPekerjaan.find(
              (opt) => opt.value === formData.id_detail_pekerjaan,
            ) || null
          }
          isDisabled={!formData.id_pekerjaan}
          onChange={(selected) => {
            setFormData((prev) => ({
              ...prev,
              id_detail_pekerjaan: selected?.value || null,
              id_vendor: selected?.id_vendor || null,
              id_driver: null,
              id_kendaraan: null,
            }));
            setJenisPekerjaan(selected?.jenis_pekerjaan || "");
            setTarifTonase(selected?.tarif_tonase || 0);
          }}
          placeholder="Pilih Detail Pekerjaan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_wo" className="form-label">
          Tanggal WO
        </label>
        <input
          type="date"
          className="form-control"
          id="tanggal_wo"
          value={formData.tanggal_wo || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_driver" className="form-label">
          Driver
        </label>
        <Select
          id="id_driver"
          options={optionsDriver}
          value={
            optionsDriver.find((opt) => opt.value === formData.id_driver) ||
            null
          }
          onChange={(selected) =>
            setFormData((prev) => ({
              ...prev,
              id_driver: selected?.value || null,
            }))
          }
          placeholder="Pilih Driver"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_kendaraan" className="form-label">
          Kendaraan
        </label>
        <Select
          id="id_kendaraan"
          options={optionsKendaraan}
          value={
            optionsKendaraan.find(
              (opt) => opt.value === formData.id_kendaraan,
            ) || null
          }
          onChange={(selected) =>
            setFormData((prev) => ({
              ...prev,
              id_kendaraan: selected?.value || null,
            }))
          }
          placeholder="Pilih Kendaraan"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="muatan" className="form-label">
          Muatan
        </label>
        <input
          type="text"
          className="form-control"
          id="muatan"
          placeholder="Muatan"
          value={formData.muatan || ""}
          onChange={handleChange}
        />
      </div>
      {jenisPekerjaan !== "Project" && (
        <>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="km_isi" className="form-label">
              KM Isi
            </label>
            <input
              type="number"
              className="form-control"
              id="km_isi"
              placeholder="KM Isi"
              value={formData.km_isi || ""}
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="km_kosong" className="form-label">
              KM Kosong
            </label>
            <input
              type="number"
              className="form-control"
              id="km_kosong"
              placeholder="KM Kosong"
              value={formData.km_kosong || ""}
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="gaji_driver" className="form-label">
              Gaji Driver
            </label>
            <input
              type="number"
              className="form-control"
              id="gaji_driver"
              placeholder="Gaji Driver"
              value={formData.gaji_driver || ""}
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="tol" className="form-label">
              Tol
            </label>
            <input
              type="number"
              className="form-control"
              id="tol"
              placeholder="Tol"
              value={formData.tol || ""}
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="lain_lain" className="form-label">
              Lain-lain
            </label>
            <input
              type="number"
              className="form-control"
              id="lain_lain"
              placeholder="Lain-lain"
              value={formData.lain_lain || ""}
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="keterangan_lain_lain" className="form-label">
              Keterangan Lain-lain
            </label>
            <input
              type="text"
              className="form-control"
              id="keterangan_lain_lain"
              placeholder="Keterangan Lain-lain"
              value={formData.keterangan_lain_lain || ""}
              onChange={handleChange}
            />
          </div>
          <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
            <label htmlFor="rute" className="form-label">
              Rute
            </label>
            <input
              type="text"
              className="form-control"
              id="rute"
              placeholder="Rute"
              value={formData.rute || ""}
              onChange={handleChange}
            />
          </div>
        </>
      )}
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tonase_total" className="form-label">
          Tonase Total
        </label>
        <input
          type="number"
          className="form-control"
          id="tonase_total"
          placeholder="Tonase Total"
          value={formData.tonase_total || ""}
          onChange={handleChange}
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tarif_total" className="form-label">
          Tarif Total
        </label>
        <input
          type="number"
          className="form-control"
          id="tarif_total"
          placeholder="Tarif Total"
          value={formData.tarif_total}
          disabled
          readOnly
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="status_dokumen" className="form-label">
          Status Dokumen
        </label>
        <Select
          id="status_dokumen"
          options={optionsStatusDokumen}
          value={
            optionsStatusDokumen.find(
              (opt) => opt.value === formData.status_dokumen,
            ) || null
          }
          onChange={(selected) =>
            setFormData((prev) => ({
              ...prev,
              status_dokumen: selected?.value || "",
            }))
          }
          placeholder="Pilih Status Dokumen"
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="status_wo" className="form-label">
          Status WO
        </label>
        <Select
          id="status_wo"
          options={optionsStatusWO}
          value={
            optionsStatusWO.find((opt) => opt.value === formData.status_wo) ||
            null
          }
          onChange={(selected) =>
            setFormData((prev) => ({
              ...prev,
              status_wo: selected?.value || "",
            }))
          }
          placeholder="Pilih Status WO"
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="status_pembayaran" className="form-label">
          Status Pembayaran
        </label>
        <Select
          id="status_pembayaran"
          options={optionsStatusPembayaran}
          value={
            optionsStatusPembayaran.find(
              (opt) => opt.value === formData.status_pembayaran,
            ) || null
          }
          onChange={(selected) =>
            setFormData((prev) => ({
              ...prev,
              status_pembayaran: selected?.value || "",
            }))
          }
          placeholder="Pilih Status Pembayaran"
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="status_invoice" className="form-label">
          Status Invoice
        </label>
        <Select
          id="status_invoice"
          options={optionsStatusInvoice}
          value={
            optionsStatusInvoice.find(
              (opt) => opt.value === formData.status_invoice,
            ) || null
          }
          onChange={(selected) =>
            setFormData((prev) => ({
              ...prev,
              status_invoice: selected?.value || "",
            }))
          }
          placeholder="Pilih Status Invoice"
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="proses" className="form-label">
          Proses
        </label>
        <button className="btn btn-primary w-100" onClick={handleSave}>
          SIMPAN PERUBAHAN
        </button>
      </div>
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Form Input Detail Muatan
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_muat" className="form-label">
          Tanggal Muat
        </label>
        <input
          type="date"
          className="form-control"
          id="tanggal_muat"
          value={formMuat.tanggal_muat || ""}
          onChange={(e) =>
            setFormMuat({ ...formMuat, tanggal_muat: e.target.value })
          }
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_kabupaten_kota" className="form-label">
          Kabupaten/Kota
        </label>
        <Select
          id="id_kabupaten_kota"
          options={optionsKabupatenKota}
          value={
            optionsKabupatenKota.find(
              (opt) => opt.value === formMuat.id_kabupaten_kota,
            ) || null
          }
          onChange={(selected) => {
            let sharelock = "";
            if (selected?.value === "3212") {
              sharelock = "https://maps.app.goo.gl/LkcJnsKqgQ9DgWGB7";
            } else if (["3206", "3278"].includes(selected?.value)) {
              sharelock = "https://maps.app.goo.gl/pz4jVU9t6EAEg7QH6";
            }
            setFormMuat((prev) => ({
              ...prev,
              id_kabupaten_kota: selected?.value || null,
              sharelock_muat: sharelock,
            }));
          }}
          placeholder="Pilih Kabupaten/Kota"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="sharelock_muat" className="form-label">
          Titik Muat
        </label>
        <Select
          id="sharelock_muat"
          options={optionsShareLokasi}
          value={
            optionsShareLokasi.find(
              (opt) => opt.value === formMuat.sharelock_muat,
            ) || null
          }
          onChange={(selected) =>
            setFormMuat((prev) => ({
              ...prev,
              sharelock_muat: selected?.value || null,
            }))
          }
          placeholder="Pilih Titik Muat"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="detail_lokasi_muat" className="form-label">
          Detail Lokasi Muat
        </label>
        <input
          type="text"
          className="form-control"
          id="detail_lokasi_muat"
          value={formMuat.detail_lokasi_muat || ""}
          onChange={(e) =>
            setFormMuat({ ...formMuat, detail_lokasi_muat: e.target.value })
          }
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tonase" className="form-label">
          Tonase
        </label>
        <input
          type="number"
          className={`form-control ${!isTonaseValid ? "is-invalid" : ""}`}
          id="tonase"
          value={formMuat.tonase}
          onChange={(e) => setFormMuat({ ...formMuat, tonase: e.target.value })}
        />
        {!isTonaseValid && (
          <div className="invalid-feedback">
            Total tonase akan melebihi batas!
          </div>
        )}
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tarif_muat" className="form-label">
          Biaya Muat
        </label>
        <input
          type="number"
          className="form-control"
          id="tarif_muat"
          value={formMuat.tarif_muat}
          onChange={(e) =>
            setFormMuat({ ...formMuat, tarif_muat: e.target.value })
          }
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="total_tarif_muat" className="form-label">
          Total Tarif Muat
        </label>
        <input
          type="number"
          className="form-control"
          id="total_tarif_muat"
          value={formMuat.total_tarif_muat}
          readOnly
          disabled
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="status_muat" className="form-label">
          Status
        </label>
        <Select
          id="status_muat"
          options={optionsStatusMuatan}
          value={
            optionsStatusMuatan.find((opt) => opt.value === formMuat.status) ||
            null
          }
          onChange={(selected) =>
            setFormMuat({ ...formMuat, status: selected?.value })
          }
          placeholder="Pilih Status"
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="preview" className="form-label">
          Proses
        </label>
        <div className="d-flex gap-2">
          <button
            className={`btn w-100 ${editingMuatId ? "btn-warning" : "btn-primary"}`}
            onClick={handleSaveMuat}
            disabled={!isTonaseValid}
          >
            {editingMuatId ? "UPDATE DATA MUATAN" : "TAMBAH DATA MUATAN"}
          </button>
          {editingMuatId && (
            <button
              className="btn btn-secondary"
              onClick={handleCancelEditMuat}
            >
              BATAL
            </button>
          )}
        </div>
      </div>
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start">
            <div className="divider-text">
              <span className="menu-header-text fs-6">Item Detail Muat</span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="table-responsive text-nowrap">
          <table className="table">
            <thead>
              <tr style={{ cursor: "pointer" }}>
                <th style={{ width: "50px", minWidth: "50px" }}>No</th>
                <th style={{ minWidth: "120px" }}>Tanggal</th>
                <th style={{ minWidth: "200px" }}>Lokasi Muat</th>
                <th style={{ minWidth: "200px" }}>Detail Lokasi</th>
                <th style={{ minWidth: "100px" }}>Tonase</th>
                <th style={{ minWidth: "150px" }}>Tarif</th>
                <th style={{ minWidth: "150px" }}>Total Tarif</th>
                <th style={{ minWidth: "100px" }}>Status</th>
                <th style={{ minWidth: "250px" }}>Dokumen</th>
                <th style={{ minWidth: "180px" }}>Action</th>
              </tr>
            </thead>
            <tbody className="table-border-bottom-0">
              {dataMuat.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>{formatTanggalID(item.tanggal_muat)}</td>
                  <td>
                    {optionsKabupatenKota.find(
                      (opt) => opt.value == item.id_kabupaten_kota,
                    )?.label || "-"}
                  </td>
                  <td>{item.detail_lokasi_muat}</td>
                  <td>
                    {parseFloat(item.tonase || 0).toLocaleString("id-ID")}
                  </td>
                  <td>
                    {parseFloat(item.tarif_muat || 0).toLocaleString("id-ID")}
                  </td>
                  <td>
                    {parseFloat(item.total_tarif_muat || 0).toLocaleString(
                      "id-ID",
                    )}
                  </td>
                  <td>{item.status}</td>
                  <td>
                    <div className="d-flex gap-1 flex-wrap mb-2">
                      {item.path_foto_sampai_muat && (
                        <button
                          className="btn btn-sm btn-info"
                          style={{ width: "80px" }}
                          onClick={() =>
                            handlePreview(
                              item.path_foto_sampai_muat,
                              "Foto Sampai Muat",
                            )
                          }
                          title="Foto Sampai Muat"
                        >
                          Sampai
                        </button>
                      )}
                      {item.path_foto_muat && (
                        <button
                          className="btn btn-sm btn-info"
                          style={{ width: "80px" }}
                          onClick={() =>
                            handlePreview(item.path_foto_muat, "Foto Muat")
                          }
                          title="Foto Muat"
                        >
                          Muat
                        </button>
                      )}
                      {item.path_sj_muat && (
                        <button
                          className="btn btn-sm btn-info"
                          style={{ width: "80px" }}
                          onClick={() =>
                            handlePreview(item.path_sj_muat, "Foto SJ Muat")
                          }
                          title="Foto SJ Muat"
                        >
                          SJ
                        </button>
                      )}
                      {item.path_nota_timbang && (
                        <button
                          className="btn btn-sm btn-info"
                          style={{ width: "80px" }}
                          onClick={() =>
                            handlePreview(
                              item.path_nota_timbang,
                              "Foto Nota Timbang",
                            )
                          }
                          title="Foto Nota Timbang"
                        >
                          Nota
                        </button>
                      )}
                    </div>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-primary me-2"
                      style={{ width: "150px" }}
                      onClick={() => handleOpenUpload(item)}
                    >
                      <i className="bx bx-upload me-2"></i> Upload Dokumen
                    </button>
                    <button
                      className="btn btn-sm btn-warning me-2"
                      style={{ width: "150px" }}
                      onClick={() => handleEditMuat(item)}
                    >
                      <i className="bx bx-edit me-2"></i> Edit Data Muat
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      style={{ width: "150px" }}
                      onClick={() => handleDeleteMuat(item.id)}
                    >
                      <i className="bx bx-trash me-2"></i> Hapus Data Muat
                    </button>
                  </td>
                </tr>
              ))}
              <tr>
                <td colSpan={4} className="text-center fw-bold">
                  TOTAL
                </td>
                <td className="fw-bold">
                  {totalTonase.toLocaleString("id-ID")}
                </td>
                <td></td>
                <td className="fw-bold">
                  {totalBiaya.toLocaleString("id-ID")}
                </td>
                <td colSpan={3}></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start">
            <div className="divider-text">
              <span className="menu-header-text fs-6">
                Form Input Detail Bongkar
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tanggal_bongkar" className="form-label">
          Tanggal Bongkar
        </label>
        <input
          type="date"
          className="form-control"
          id="tanggal_bongkar"
          value={formBongkar.tanggal_bongkar || ""}
          onChange={(e) =>
            setFormBongkar({ ...formBongkar, tanggal_bongkar: e.target.value })
          }
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="id_kabupaten_kota_bongkar" className="form-label">
          Kabupaten/Kota
        </label>
        <Select
          id="id_kabupaten_kota_bongkar"
          options={optionsKabupatenKota}
          value={
            optionsKabupatenKota.find(
              (opt) => opt.value === formBongkar.id_kabupaten_kota,
            ) || null
          }
          onChange={(selected) => {
            let sharelock = "";
            if (selected?.value === "3212") {
              sharelock = "https://maps.app.goo.gl/LkcJnsKqgQ9DgWGB7";
            } else if (["3206", "3278"].includes(selected?.value)) {
              sharelock = "https://maps.app.goo.gl/pz4jVU9t6EAEg7QH6";
            }
            setFormBongkar((prev) => ({
              ...prev,
              id_kabupaten_kota: selected?.value || null,
              sharelock_bongkar: sharelock,
            }));
          }}
          placeholder="Pilih Kabupaten/Kota"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="sharelock_bongkar" className="form-label">
          Titik Bongkar
        </label>
        <Select
          id="sharelock_bongkar"
          options={optionsShareLokasi}
          value={
            optionsShareLokasi.find(
              (opt) => opt.value === formBongkar.sharelock_bongkar,
            ) || null
          }
          onChange={(selected) =>
            setFormBongkar((prev) => ({
              ...prev,
              sharelock_bongkar: selected?.value || null,
            }))
          }
          placeholder="Pilih Titik Bongkar"
          isClearable
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="detail_lokasi_bongkar" className="form-label">
          Detail Lokasi Bongkar
        </label>
        <input
          type="text"
          className="form-control"
          id="detail_lokasi_bongkar"
          value={formBongkar.detail_lokasi_bongkar || ""}
          onChange={(e) =>
            setFormBongkar({
              ...formBongkar,
              detail_lokasi_bongkar: e.target.value,
            })
          }
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tonase_bongkar" className="form-label">
          Tonase
        </label>
        <input
          type="number"
          className={`form-control ${!isTonaseBongkarValid ? "is-invalid" : ""}`}
          id="tonase_bongkar"
          value={formBongkar.tonase}
          onChange={(e) =>
            setFormBongkar({ ...formBongkar, tonase: e.target.value })
          }
        />
        {!isTonaseBongkarValid && (
          <div className="invalid-feedback">
            Total tonase akan melebihi batas!
          </div>
        )}
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="tarif_bongkar" className="form-label">
          Biaya Bongkar
        </label>
        <input
          type="number"
          className="form-control"
          id="tarif_bongkar"
          value={formBongkar.tarif_bongkar}
          onChange={(e) =>
            setFormBongkar({ ...formBongkar, tarif_bongkar: e.target.value })
          }
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="total_tarif_bongkar" className="form-label">
          Total Tarif Bongkar
        </label>
        <input
          type="number"
          className="form-control"
          id="total_tarif_bongkar"
          value={formBongkar.total_tarif_bongkar}
          readOnly
          disabled
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="status_bongkar" className="form-label">
          Status
        </label>
        <Select
          id="status_bongkar"
          options={optionsStatusMuatan}
          value={
            optionsStatusMuatan.find(
              (opt) => opt.value === formBongkar.status,
            ) || null
          }
          onChange={(selected) =>
            setFormBongkar({ ...formBongkar, status: selected?.value })
          }
          placeholder="Pilih Status"
        />
      </div>
      <div className="col-lg-3 col-md-3 col-sm-12 mb-3">
        <label htmlFor="preview" className="form-label">
          Proses
        </label>
        <div className="d-flex gap-2">
          <button
            className={`btn w-100 ${editingBongkarId ? "btn-warning" : "btn-primary"}`}
            onClick={handleSaveBongkar}
            disabled={!isTonaseBongkarValid}
          >
            {editingBongkarId ? "UPDATE DATA BONGKAR" : "TAMBAH DATA BONGKAR"}
          </button>
          {editingBongkarId && (
            <button
              className="btn btn-secondary"
              onClick={handleCancelEditBongkar}
            >
              BATAL
            </button>
          )}
        </div>
      </div>
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start">
            <div className="divider-text">
              <span className="menu-header-text fs-6">Item Detail Bongkar</span>
            </div>
          </div>
        </div>
      </div>
      <div className="col-lg-12">
        <div className="table-responsive text-nowrap">
          <table className="table">
            <thead>
              <tr style={{ cursor: "pointer" }}>
                <th style={{ width: "50px", minWidth: "50px" }}>No</th>
                <th style={{ minWidth: "120px" }}>Tanggal</th>
                <th style={{ minWidth: "200px" }}>Lokasi Bongkar</th>
                <th style={{ minWidth: "200px" }}>Detail Lokasi</th>
                <th style={{ minWidth: "100px" }}>Tonase</th>
                <th style={{ minWidth: "150px" }}>Tarif</th>
                <th style={{ minWidth: "150px" }}>Total Tarif</th>
                <th style={{ minWidth: "100px" }}>Status</th>
                <th style={{ minWidth: "250px" }}>Dokumen</th>
                <th style={{ minWidth: "180px" }}>Action</th>
              </tr>
            </thead>
            <tbody className="table-border-bottom-0">
              {dataBongkar.map((item, index) => (
                <tr key={item.id}>
                  <td>{index + 1}</td>
                  <td>{formatTanggalID(item.tanggal_bongkar)}</td>
                  <td>
                    {optionsKabupatenKota.find(
                      (opt) => opt.value == item.id_kabupaten_kota,
                    )?.label || "-"}
                  </td>
                  <td>{item.detail_lokasi_bongkar}</td>
                  <td>
                    {parseFloat(item.tonase || 0).toLocaleString("id-ID")}
                  </td>
                  <td>
                    {parseFloat(item.tarif_bongkar || 0).toLocaleString(
                      "id-ID",
                    )}
                  </td>
                  <td>
                    {parseFloat(item.total_tarif_bongkar || 0).toLocaleString(
                      "id-ID",
                    )}
                  </td>
                  <td>{item.status}</td>
                  <td>
                    <div className="d-flex gap-1 flex-wrap mb-2">
                      {item.path_foto_sampai_bongkar && (
                        <button
                          className="btn btn-sm btn-info"
                          style={{ width: "80px" }}
                          onClick={() =>
                            handlePreview(
                              item.path_foto_sampai_bongkar,
                              "Foto Sampai Bongkar",
                            )
                          }
                          title="Foto Sampai Bongkar"
                        >
                          Sampai
                        </button>
                      )}
                      {item.path_foto_bongkar && (
                        <button
                          className="btn btn-sm btn-info"
                          style={{ width: "80px" }}
                          onClick={() =>
                            handlePreview(
                              item.path_foto_bongkar,
                              "Foto Bongkar",
                            )
                          }
                          title="Foto Bongkar"
                        >
                          Bongkar
                        </button>
                      )}
                      {item.path_sj_bongkar && (
                        <button
                          className="btn btn-sm btn-info"
                          style={{ width: "80px" }}
                          onClick={() =>
                            handlePreview(
                              item.path_sj_bongkar,
                              "Foto SJ Bongkar",
                            )
                          }
                          title="Foto SJ Bongkar"
                        >
                          SJ
                        </button>
                      )}
                      {item.path_nota_timbang_bongkar && (
                        <button
                          className="btn btn-sm btn-info"
                          style={{ width: "80px" }}
                          onClick={() =>
                            handlePreview(
                              item.path_nota_timbang_bongkar,
                              "Foto Nota Timbang",
                            )
                          }
                          title="Foto Nota Timbang"
                        >
                          Nota
                        </button>
                      )}
                    </div>
                  </td>
                  <td>
                    <button
                      className="btn btn-sm btn-primary me-2"
                      style={{ width: "150px" }}
                      onClick={() => handleOpenUploadBongkar(item)}
                    >
                      <i className="bx bx-upload me-2"></i> Upload Dokumen
                    </button>
                    <button
                      className="btn btn-sm btn-warning me-2"
                      style={{ width: "150px" }}
                      onClick={() => handleEditBongkar(item)}
                    >
                      <i className="bx bx-edit me-2"></i> Edit Data Bongkar
                    </button>
                    <button
                      className="btn btn-sm btn-danger"
                      style={{ width: "150px" }}
                      onClick={() => handleDeleteBongkar(item.id)}
                    >
                      <i className="bx bx-trash me-2"></i> Hapus Data Bongkar
                    </button>
                  </td>
                </tr>
              ))}
              <tr>
                <td colSpan={4} className="text-center fw-bold">
                  TOTAL
                </td>
                <td className="fw-bold">
                  {totalTonaseBongkar.toLocaleString("id-ID")}
                </td>
                <td></td>
                <td className="fw-bold">
                  {totalBiayaBongkar.toLocaleString("id-ID")}
                </td>
                <td colSpan={3}></td>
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
                <h6 className="modal-title">{previewTitle}</h6>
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

      {/* Modal Upload Dokumen */}
      {showUploadModal && selectedMuat && (
        <div
          className="modal fade show"
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Upload Dokumen Muatan</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowUploadModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Foto Sampai Muat</label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={(e) =>
                      setUploadFiles({
                        ...uploadFiles,
                        file_sampai_muat: e.target.files[0],
                      })
                    }
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Foto Muat</label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={(e) =>
                      setUploadFiles({
                        ...uploadFiles,
                        file_muat: e.target.files[0],
                      })
                    }
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Foto SJ Muat</label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={(e) =>
                      setUploadFiles({
                        ...uploadFiles,
                        file_sj_muat: e.target.files[0],
                      })
                    }
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Foto Nota Timbang</label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={(e) =>
                      setUploadFiles({
                        ...uploadFiles,
                        file_nota_timbang: e.target.files[0],
                      })
                    }
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSaveUpload}
                >
                  Simpan Dokumen
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Upload Dokumen Bongkar */}
      {showUploadBongkarModal && selectedBongkar && (
        <div
          className="modal fade show"
          style={{ display: "block", backgroundColor: "rgba(0,0,0,0.5)" }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Upload Dokumen Bongkar</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowUploadBongkarModal(false)}
                ></button>
              </div>
              <div className="modal-body">
                <div className="mb-3">
                  <label className="form-label">Foto Sampai Bongkar</label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={(e) =>
                      setUploadFilesBongkar({
                        ...uploadFilesBongkar,
                        file_sampai_bongkar: e.target.files[0],
                      })
                    }
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Foto Bongkar</label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={(e) =>
                      setUploadFilesBongkar({
                        ...uploadFilesBongkar,
                        file_bongkar: e.target.files[0],
                      })
                    }
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Foto SJ Bongkar</label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={(e) =>
                      setUploadFilesBongkar({
                        ...uploadFilesBongkar,
                        file_sj_bongkar: e.target.files[0],
                      })
                    }
                  />
                </div>
                <div className="mb-3">
                  <label className="form-label">Foto Nota Timbang</label>
                  <input
                    type="file"
                    className="form-control"
                    onChange={(e) =>
                      setUploadFilesBongkar({
                        ...uploadFilesBongkar,
                        file_nota_timbang_bongkar: e.target.files[0],
                      })
                    }
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleSaveUploadBongkar}
                >
                  Simpan Dokumen
                </button>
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
