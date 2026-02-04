import React, { useState, useEffect } from "react";
import { Edit2, Trash2, Eye } from "lucide-react";
import { useFormik } from "formik";
import * as Yup from "yup";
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

const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);

  // --- API CALLS ---
  const fetchServices = async () => {
    setLoading(true);
    try {
      // Use the paginated endpoint you just fixed in the backend
      const res = await api.get(`/admin/services?page=${currentPage}&limit=${itemsPerPage}`);
      
      // Matching backend structure: { success: true, count: X, services: [...] }
      setServices(res.data.services || []);
      setTotalCount(res.data.count || 0);
    } catch (err) {
      toast.error("Failed to load services");
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, [currentPage, itemsPerPage]);

  // --- FORMIK CONFIGURATION ---
  const formik = useFormik({
    initialValues: {
      name: "",
      priority_level: 1,
      estimated_time: 10,
      status: "active"
    },
    validationSchema: Yup.object({
      name: Yup.string().required("Service name is required"),
      priority_level: Yup.number().min(1, "Minimum priority is 1").required("Required"),
      estimated_time: Yup.number().min(1, "Minimum 1 minute").required("Required"),
    }),
    onSubmit: async (values) => {
      try {
        if (editingService) {
          await api.put(`/admin/services/${editingService.id}`, values);
          toast.success("Service updated successfully");
        } else {
          await api.post("/admin/services", values);
          toast.success("Service created successfully");
        }
        setIsModalOpen(false);
        fetchServices();
        formik.resetForm();
      } catch (err) {
        toast.error(err.response?.data?.error || "Error saving service");
      }
    },
  });

  // --- EVENT HANDLERS ---
  const handleEdit = (service) => {
    setEditingService(service);
    formik.setValues({
      name: service.name,
      priority_level: service.priority_level,
      estimated_time: service.estimated_time,
      status: service.status || "active"
    });
    setIsModalOpen(true);
  };

  const handleDeleteClick = (service) => {
    setEditingService(service);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/admin/services/${editingService.id}`);
      toast.warning("Service deleted successfully");
      setIsDeleteModalOpen(false);
      fetchServices();
    } catch (err) {
      toast.error("Could not delete service");
    }
  };

  const columns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Service Name" },
    { 
      key: "priority_level", 
      label: "Priority", 
      render: (val) => (
        <span className="px-2 py-1 bg-slate-100 rounded text-xs font-bold text-slate-600">
          Level {val}
        </span>
      )
    },
    {
      key: "estimated_time",
      label: "Est. Duration",
      render: (val) => <span className="font-medium">{val} mins</span>,
    },
    {
      key: "status",
      label: "Status",
      render: (val) => (
        <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${val === 'active' || val === true ? "bg-emerald-100 text-[#1F8C69]" : "bg-red-100 text-red-600"}`}>
          {val === 'active' || val === true ? "Active" : "Inactive"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <ToastContainer position="top-right" autoClose={3000} />
      <Breadcrumbs />

      <div className="flex justify-between items-center px-2">
        <div>
          <h1 className="text-2xl font-bold text-[#164778]">Services Configuration</h1>
          <p className="text-slate-500 text-sm font-medium">
            Manage ticket categories, priority levels, and processing times.
          </p>
        </div>
        <PrimaryButton
          onClick={() => {
            setEditingService(null);
            formik.resetForm();
            setIsModalOpen(true);
          }}
        >
          Add New Service
        </PrimaryButton>
      </div>

      {/* DATA TABLE WITH INTEGRATED PAGINATION */}
      <DataTable
        columns={columns}
        data={services}
        loading={loading}
        currentPage={currentPage}
        totalPages={Math.ceil(totalCount / itemsPerPage)}
        onPageChange={(page) => setCurrentPage(page)}
        itemsPerPage={itemsPerPage}
        onItemsPerPageChange={(size) => {
          setItemsPerPage(size);
          setCurrentPage(1);
        }}
        actions={(service) => (
          <div className="flex gap-1 justify-end">
            <button onClick={() => handleEdit(service)} className="p-2 text-slate-400 hover:text-[#1F8C69] transition-colors">
              <Edit2 size={18} />
            </button>
            <button onClick={() => handleDeleteClick(service)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
              <Trash2 size={18} />
            </button>
          </div>
        )}
      />

      {/* CREATE / EDIT MODAL */}
      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingService ? "Update Service" : "Register New Service"}
      >
        <form onSubmit={formik.handleSubmit} className="space-y-4">
          <FormField
            label="Service Name"
            name="name"
            {...formik.getFieldProps("name")}
            error={formik.errors.name}
            touched={formik.touched.name}
          />
          <div className="grid grid-cols-2 gap-4">
            <FormField
              label="Priority Level"
              name="priority_level"
              type="number"
              {...formik.getFieldProps("priority_level")}
              error={formik.errors.priority_level}
              touched={formik.touched.priority_level}
            />
            <FormField
              label="Estimated Time (Mins)"
              name="estimated_time"
              type="number"
              {...formik.getFieldProps("estimated_time")}
              error={formik.errors.estimated_time}
              touched={formik.touched.estimated_time}
            />
          </div>
          
          {editingService && (
            <FormField 
              label="Status" 
              name="status" 
              type="select"
              options={[{label: 'Active', value: 'active'}, {label: 'Inactive', value: 'inactive'}]}
              {...formik.getFieldProps("status")}
            />
          )}

          <div className="flex justify-end gap-3 pt-6">
            <SecondaryButton type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <PrimaryButton type="submit" loading={formik.isSubmitting}>
              {editingService ? "Save Changes" : "Create Service"}
            </PrimaryButton>
          </div>
        </form>
      </Modal>

      {/* DELETE MODAL */}
      <Modal
        open={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Delete Service"
      >
        <div className="space-y-4">
          <p className="text-slate-600 leading-relaxed">
            Are you sure you want to delete the <span className="font-bold text-slate-800">{editingService?.name}</span> service? 
            This will remove it from the Kiosk selection.
          </p>
          <div className="flex justify-end gap-3 mt-6">
            <SecondaryButton onClick={() => setIsDeleteModalOpen(false)}>
              Cancel
            </SecondaryButton>
            <button
              onClick={confirmDelete}
              className="bg-red-600 text-white px-5 py-2 rounded-xl font-bold hover:bg-red-700 transition-all"
            >
              Confirm Delete
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default AdminServices;