import React, { useState, useEffect } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Edit2, Trash2, Eye } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// API Utility
import api from "../../api/api";

// Shared Components
import { DataTable } from "../../components/DataTable";
import { PrimaryButton, SecondaryButton } from "../../components/Button";
import { FormField } from "../../components/FormField";
import Modal from "../../components/Modal";
import Breadcrumbs from "../../components/Breadcrumbs";

const AdminBranches = () => {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);

  const fetchBranches = async () => {
    setLoading(true);
    try {
      // Use the paginated endpoint: /branches?page=X&limit=Y
      const res = await api.get(
        `/admin/branches?page=${currentPage}&limit=${itemsPerPage}`,
      );

      // Matching backend response: { success: true, count: X, branches: [...] }
      setBranches(res.data.branches || []);
      setTotalCount(res.data.count || 0);
    } catch (err) {
      toast.error("Error fetching branches");
      setBranches([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, [currentPage, itemsPerPage]);

  const formik = useFormik({
    initialValues: {
      name: "",
      address: "", // Mapping 'location' from your UI to 'address' in DB
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Branch name is required"),
      address: Yup.string().required("Address is required"),
    }),
    onSubmit: async (values) => {
      try {
        if (editingBranch) {
          await api.put(`/admin/branches/${editingBranch.id}`, values);
          toast.success("Branch updated successfully");
        } else {
          await api.post("/admin/branches", values);
          toast.success("Branch created successfully");
        }
        setIsModalOpen(false);
        fetchBranches();
        formik.resetForm();
      } catch (err) {
        toast.error(err.response?.data?.error || "Save error");
      }
    },
  });

  const handleEdit = (branch) => {
    setEditingBranch(branch);
    formik.setValues({
      name: branch.name,
      address: branch.address,
    });
    setIsModalOpen(true);
  };

  const handleDeleteClick = (branch) => {
    setEditingBranch(branch);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/admin/branches/${editingBranch.id}`);
      toast.warning("Branch deleted successfully");
      setIsDeleteModalOpen(false);
      fetchBranches();
    } catch (err) {
      toast.error("Could not delete branch");
    }
  };

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Branch Name" },
    { key: "address", label: "Location / Address" },
    {
      key: "created_at",
      label: "Created Date",
      render: (val) => new Date(val).toLocaleDateString(),
    },
  ];

  return (
    <div className="space-y-6">
      <ToastContainer position="top-right" autoClose={3000} />
      <Breadcrumbs />

      <div className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-2xl font-bold text-[#164778]">
            Branch Management
          </h1>
          <p className="text-slate-500 text-sm font-medium">
            Configure and manage physical branch locations.
          </p>
        </div>
        <PrimaryButton
          onClick={() => {
            setEditingBranch(null);
            formik.resetForm();
            setIsModalOpen(true);
          }}
        >
          Add New Branch
        </PrimaryButton>
      </div>

      <DataTable
        columns={columns}
        data={branches}
        loading={loading}
        currentPage={currentPage}
        totalPages={Math.ceil(totalCount / itemsPerPage)}
        onPageChange={(page) => setCurrentPage(page)}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={(size) => {
          setItemsPerPage(size);
          setCurrentPage(1);
        }}
        actions={(branch) => (
          <div className="flex gap-1 justify-end">
            <button
              onClick={() => handleEdit(branch)}
              className="p-2 text-slate-400 hover:text-[#1F8C69] transition-colors"
              title="Edit Branch"
            >
              <Edit2 size={18} />
            </button>
            <button
              onClick={() => handleDeleteClick(branch)}
              className="p-2 text-slate-400 hover:text-red-500 transition-colors"
              title="Delete Branch"
            >
              <Trash2 size={18} />
            </button>
          </div>
        )}
      />

      {/* CREATE / EDIT MODAL */}
      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBranch ? "Update Branch" : "Register New Branch"}
      >
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <FormField
            label="Branch Name"
            name="name"
            {...formik.getFieldProps("name")}
            error={formik.errors.name}
            touched={formik.touched.name}
          />
          <FormField
            label="Location / Address"
            name="address"
            {...formik.getFieldProps("address")}
            error={formik.errors.address}
            touched={formik.touched.address}
          />

          <div className="flex justify-end gap-3 pt-6">
            <SecondaryButton
              type="button"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" loading={formik.isSubmitting}>
              {editingBranch ? "Save Changes" : "Create Branch"}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* DELETE MODAL */}
      <Modal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Deletion"
      >
        <div className="space-y-4">
          <p className="text-slate-600 leading-relaxed">
            Are you sure you want to delete{" "}
            <span className="font-bold text-slate-800">
              {editingBranch?.name}
            </span>
            ? All data associated with this branch will be affected.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <SecondaryButton onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <button
              onClick={confirmDelete}
              className="bg-red-600 text-white px-5 py-2 rounded-xl font-bold hover:bg-red-700 shadow-lg shadow-red-100 transition-all"
            >
              Delete Branch
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminBranches;
