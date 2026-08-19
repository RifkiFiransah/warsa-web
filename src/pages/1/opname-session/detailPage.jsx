import axios from "axios";
import { useEffect, useState, useCallback } from "react";
import PropTypes from "prop-types";
import Swal from "sweetalert2";
import Select from "react-select";

const DetailPage = ({ detailId, handleBackClick }) => {
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
  const FILE_BASE_URL = import.meta.env.VITE_FILE_BASE_URL;
  const token = localStorage.getItem("token");

  const [sessionData, setSessionData] = useState({ title: "", status: "" });
  const [opnameDetails, setOpnameDetails] = useState([]);

  const [optionsItem, setOptionsItem] = useState([]);
  const [optionsUnit, setOptionsUnit] = useState([]);
  const [optionsLocation, setOptionsLocation] = useState([]);

  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [physicalQty, setPhysicalQty] = useState(1);
  const [photoEvidence, setPhotoEvidence] = useState(null);

  const fetchSession = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/opname-session/filtered`,
        { id: [detailId], page: 1, perPage: 1 },
        { headers: { Authorization: token } },
      );
      if (response.data.data && response.data.data.length > 0) {
        setSessionData(response.data.data[0]);
      }
    } catch (error) {
      console.error("Error fetching session:", error);
    }
  }, [API_BASE_URL, token, detailId]);

  const fetchOpnameDetails = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/opname-detail/filtered`,
        { session_id: detailId, page: 1, perPage: 1000 },
        { headers: { Authorization: token } },
      );
      setOpnameDetails(response.data.data || []);
    } catch (error) {
      console.error("Error fetching opname details:", error);
    }
  }, [API_BASE_URL, token, detailId]);

  const fetchItems = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/item/filtered`,
        { page: 1, perPage: 1000 },
        { headers: { Authorization: token } },
      );
      setOptionsItem(
        response.data.data.map((i) => ({
          value: i.id,
          label: i.name,
          is_serialized: i.is_serialized,
        })),
      );
    } catch (error) {
      console.error("Error fetching items:", error);
    }
  }, [API_BASE_URL, token]);

  const fetchItemUnits = useCallback(
    async (itemId) => {
      try {
        const response = await axios.post(
          `${API_BASE_URL}/item-unit/filtered`,
          { item_id: itemId, page: 1, perPage: 1000 },
          { headers: { Authorization: token } },
        );
        setOptionsUnit(
          response.data.data.map((u) => ({
            value: u.id,
            label: u.unique_qr_code,
            current_location_id: u.current_location_id,
          })),
        );
      } catch (error) {
        console.error("Error fetching units:", error);
      }
    },
    [API_BASE_URL, token],
  );

  const fetchLocations = useCallback(async () => {
    try {
      const response = await axios.post(
        `${API_BASE_URL}/location/filtered`,
        { page: 1, perPage: 1000 },
        { headers: { Authorization: token } },
      );
      setOptionsLocation(
        response.data.data.map((l) => ({
          value: l.id,
          label: l.room_name ? `${l.room_name} - ${l.rack_code}` : l.rack_code,
        })),
      );
    } catch (error) {
      console.error("Error fetching locations:", error);
    }
  }, [API_BASE_URL, token]);

  useEffect(() => {
    fetchSession();
    fetchOpnameDetails();
    fetchItems();
    fetchLocations();
  }, [fetchSession, fetchOpnameDetails, fetchItems, fetchLocations]);

  useEffect(() => {
    if (selectedItem && selectedItem.is_serialized) {
      fetchItemUnits(selectedItem.value);
    } else {
      setOptionsUnit([]);
    }
  }, [selectedItem, fetchItemUnits]);

  useEffect(() => {
    if (selectedUnit && selectedUnit.current_location_id) {
      const loc = optionsLocation.find(
        (l) => l.value === selectedUnit.current_location_id,
      );
      setSelectedLocation(loc || null);
    }
  }, [selectedUnit, optionsLocation]);

  const handleCloseSession = async () => {
    const result = await Swal.fire({
      title: "Tutup Sesi Opname?",
      text: "Setelah ditutup, Anda tidak bisa lagi menambahkan data ke sesi ini.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, Tutup Sesi",
    });
    if (result.isConfirmed) {
      try {
        await axios.put(
          `${API_BASE_URL}/opname-session/${detailId}`,
          { status: "CLOSED" },
          { headers: { Authorization: token } },
        );
        Swal.fire("Berhasil", "Sesi berhasil ditutup", "success");
        fetchSession();
      } catch (error) {
        Swal.fire("Gagal", "Gagal menutup sesi", "error");
      }
    }
  };

  const handleAddDetail = async () => {
    if (!selectedItem)
      return Swal.fire("Peringatan", "Pilih Item terlebih dahulu", "warning");
    if (selectedItem.is_serialized && !selectedUnit)
      return Swal.fire("Peringatan", "Pilih Unit / SN", "warning");
    if (!selectedLocation)
      return Swal.fire("Peringatan", "Pilih Lokasi Gudang", "warning");

    try {
      Swal.fire({
        title: "Menyimpan...",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const payload = new FormData();
      payload.append("session_id", detailId);
      payload.append("item_id", selectedItem.value);
      if (selectedUnit) payload.append("unit_id", selectedUnit.value);
      payload.append("location_id", selectedLocation.value);
      payload.append("physical_qty", physicalQty);
      if (photoEvidence) payload.append("image", photoEvidence);

      await axios.post(`${API_BASE_URL}/opname-detail`, payload, {
        headers: {
          Authorization: token,
          "Content-Type": "multipart/form-data",
        },
      });

      Swal.fire("Berhasil", "Data fisik tercatat!", "success");
      fetchOpnameDetails();

      // Reset Form
      setSelectedItem(null);
      setSelectedUnit(null);
      setSelectedLocation(null);
      setPhysicalQty(1);
      setPhotoEvidence(null);
      document.getElementById("photoEvidenceInput").value = "";
    } catch (error) {
      Swal.fire("Gagal", "Gagal menyimpan data opname", "error");
    }
  };

  const handleDeleteDetail = async (id) => {
    if (sessionData.status === "CLOSED") return;
    const result = await Swal.fire({
      title: "Hapus Catatan?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Ya, Hapus",
    });
    if (result.isConfirmed) {
      try {
        await axios.delete(`${API_BASE_URL}/opname-detail/${id}`, {
          headers: { Authorization: token },
        });
        Swal.fire("Terhapus", "Data berhasil dihapus", "success");
        fetchOpnameDetails();
      } catch (error) {
        Swal.fire("Gagal", "Gagal menghapus data", "error");
      }
    }
  };

  return (
    <div className="row">
      <div className="col-lg-12">
        <div className="mb-3">
          <div className="divider text-start fw-bold">
            <div className="divider-text">
              <span className="menu-header-text fs-6">Detail Tiket Opname</span>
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
          untuk kembali ke Daftar Sesi Opname.
        </div>
      </div>

      {/* Info Card Dokumen */}
      <div className="col-md-5 mb-3">
        <label className="form-label">Judul Sesi Opname</label>
        <input
          type="text"
          className="form-control fw-bold"
          value={sessionData.title}
          disabled
        />
      </div>
      <div className="col-md-3 mb-3">
        <label className="form-label">Status</label>
        <div className="form-control" style={{ backgroundColor: "#eceef1" }}>
          {sessionData.status === "OPEN" ? (
            <span className="badge bg-label-success">OPEN (Aktif)</span>
          ) : (
            <span className="badge bg-label-secondary">CLOSED</span>
          )}
        </div>
      </div>
      <div className="col-md-4 mb-3 d-flex align-items-end">
        {sessionData.status === "OPEN" && (
          <button
            className="btn btn-warning w-100"
            onClick={handleCloseSession}
          >
            <i className="bx bx-lock-alt me-1"></i> TUTUP SESI INI
          </button>
        )}
      </div>

      {/* Form Tambah Data Fisik (Hanya Jika Sesi Masih OPEN) */}
      {sessionData.status === "OPEN" && (
        <>
          <div className="col-lg-12 mb-3 mt-4">
            <div className="divider text-start fw-bold">
              <div className="divider-text">
                <span className="menu-header-text fs-6">
                  Form Pencatatan Stok Fisik
                </span>
              </div>
            </div>
          </div>
          <div className="col-lg-3 col-md-4 mb-3">
            <label className="form-label">Item (Katalog)</label>
            <Select
              options={optionsItem}
              value={selectedItem}
              onChange={(s) => {
                setSelectedItem(s);
                setSelectedUnit(null);
              }}
              isClearable
              placeholder="Cari Item..."
            />
          </div>
          <div className="col-lg-3 col-md-4 mb-3">
            <label className="form-label">Unit / SN</label>
            <Select
              options={optionsUnit}
              value={selectedUnit}
              onChange={setSelectedUnit}
              isClearable
              placeholder={
                selectedItem?.is_serialized ? "Pilih Unit..." : "Non-SN"
              }
              isDisabled={!selectedItem?.is_serialized}
            />
          </div>
          <div className="col-lg-3 col-md-4 mb-3">
            <label className="form-label">Lokasi Ditemukan</label>
            <Select
              options={optionsLocation}
              value={selectedLocation}
              onChange={setSelectedLocation}
              isClearable
              placeholder="Pilih Lokasi..."
            />
          </div>
          <div className="col-lg-3 col-md-4 mb-3">
            <label className="form-label">Qty Fisik</label>
            <input
              type="number"
              className="form-control"
              min="1"
              value={physicalQty}
              onChange={(e) => setPhysicalQty(e.target.value)}
              disabled={selectedItem?.is_serialized}
            />
          </div>
          <div className="col-lg-3 col-md-4 mb-3">
            <label className="form-label">Foto Temuan (Opsional)</label>
            <input
              type="file"
              id="photoEvidenceInput"
              className="form-control"
              accept="image/*"
              onChange={(e) => setPhotoEvidence(e.target.files[0])}
            />
          </div>
          <div className="col-lg-3 col-md-4 mb-3 d-flex align-items-end">
            <button className="btn btn-primary w-100" onClick={handleAddDetail}>
              TAMBAH CATATAN
            </button>
          </div>
        </>
      )}

      {/* Tabel Hasil Opname */}
      <div className="col-lg-12 mb-3 mt-4">
        <div className="divider text-start fw-bold">
          <div className="divider-text">
            <span className="menu-header-text fs-6">
              Daftar Barang Ditemukan
            </span>
          </div>
        </div>
      </div>

      <div className="col-lg-12 mb-4">
        {opnameDetails.length > 0 ? (
          <div className="table-responsive text-nowrap">
            <table className="table table-hover mb-0">
              <thead>
                <tr>
                  <th className="text-center">No</th>
                  <th>Barang</th>
                  <th>SN / Unit QR</th>
                  <th>Lokasi</th>
                  <th className="text-center">Qty Sistem</th>
                  <th className="text-center">Qty Fisik</th>
                  <th className="text-center">Selisih</th>
                  <th className="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="table-border-bottom-0">
                {opnameDetails.map((od, index) => (
                  <tr key={od.id}>
                    <td className="text-center">{index + 1}</td>
                    <td>{od.item_name || od.item_id}</td>
                    <td>{od.unique_qr_code || "-"}</td>
                    <td>
                      {od.room_name ? `${od.room_name} - ${od.rack_code}` : "-"}
                    </td>
                    <td className="text-center">
                      <span className="badge bg-label-secondary">
                        {od.system_qty || 0}
                      </span>
                    </td>
                    <td className="text-center">
                      <span className="badge bg-label-info">
                        {od.physical_qty || 0}
                      </span>
                    </td>
                    <td className="text-center">
                      {od.discrepancy < 0 ? (
                        <span className="text-danger fw-bold">
                          {od.discrepancy}
                        </span>
                      ) : od.discrepancy > 0 ? (
                        <span className="text-success fw-bold">
                          +{od.discrepancy}
                        </span>
                      ) : (
                        <span className="text-muted">Sama (0)</span>
                      )}
                    </td>
                    <td className="text-center">
                      {od.evidence_photo && (
                        <a
                          href={`${FILE_BASE_URL}${od.evidence_photo}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-sm btn-outline-info me-2"
                          title="Lihat Foto"
                        >
                          <i className="bx bx-image-alt"></i>
                        </a>
                      )}
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDeleteDetail(od.id)}
                        disabled={sessionData.status === "CLOSED"}
                      >
                        <i className="bx bx-trash"></i>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-5">
            <i className="bx bx-scan fs-1 text-muted mb-3"></i>
            <h6 className="text-muted">
              Belum ada barang yang di-scan pada sesi opname ini.
            </h6>
          </div>
        )}
      </div>
    </div>
  );
};

DetailPage.propTypes = {
  detailId: PropTypes.number.isRequired,
  handleBackClick: PropTypes.func.isRequired,
};

export default DetailPage;
