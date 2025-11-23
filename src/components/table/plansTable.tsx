import React, { useEffect, useState } from "react";
import DataTable, { type TableColumn } from "react-data-table-component";
import { ApiHandler } from "../../lib/ApiHandler";
import { useNavigate } from "react-router-dom";
import ConfirmationModal from "../modals/ConfirmationModal";
import { toast } from "react-toastify";
import { paths } from "../../config/paths";
import { useTableSkeleton } from "../../hooks/tableLoadingAnimation";

interface Plan {
  _id: string;
  name: string;
  price: number;
  currency: string;
  durationDays: number;
  dailyMessageLimit: number;
  dailyImageLimit: number;
  dailyVideoLimit: number;
  dailyPdfLimit: number;
  dailyTokenLimit: number;
  description: string;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
}

interface PlansResponse {
  data: Plan[];
  [key: string]: any;
}

const PlansTable: React.FC = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const navigate = useNavigate();
  const { renderCell } = useTableSkeleton(loading);

  // Fake rows to preserve layout during loading
  const loadingData: Plan[] = Array.from({ length: 6 }).map((_, i) => ({
    _id: `loading-${i}`,
    name: "",
    price: 0,
    currency: "",
    durationDays: 0,
    dailyMessageLimit: 0,
    dailyImageLimit: 0,
    dailyVideoLimit: 0,
    dailyPdfLimit: 0,
    dailyTokenLimit: 0,
    description: "",
    isActive: false,
    isDefault: false,
    createdAt: "",
  }));

  useEffect(() => {
    const fetchPlans = async () => {
      setLoading(true);
      try {
        const response: PlansResponse = await ApiHandler({
          method: "GET",
          url: "/admin/plans",
        });
        setPlans(response.data || []);
      } catch (error) {
        console.error("Error fetching plans:", error);
        toast.error("Failed to fetch plans");
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const handleDeleteClick = (planId: string) => {
    setSelectedPlanId(planId);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedPlanId) return;
    setDeleting(true);
    try {
      await ApiHandler({
        method: "DELETE",
        url: `/admin/plans/${selectedPlanId}`,
      });
      setPlans((prev) => prev.filter((plan) => plan._id !== selectedPlanId));
      setDeleteModalOpen(false);
      toast.success("Plan deleted successfully");
    } catch (error) {
      console.error("Error deleting plan:", error);
      toast.error("Failed to delete plan");
    } finally {
      setDeleting(false);
      setSelectedPlanId(null);
    }
  };

  const columns: TableColumn<Plan>[] = [
    {
      name: "Sr. No",
      cell: (_row, index) => renderCell(index + 1, "20px", "16px"),
      
    },
    {
      name: "Name",
      cell: (row) => renderCell(row.name, "120px", "16px"),
    },
    {
      name: "Price",
      cell: (row) => renderCell(`${row.price} ${row.currency}`, "80px", "16px"),
    },
    {
      name: "Msg Limit",
      cell: (row) => renderCell(row.dailyMessageLimit, "60px", "16px"),
    },
    {
      name: "Img Limit",
      cell: (row) => renderCell(row.dailyImageLimit, "60px", "16px"),
    },
    {
      name: "Vid Limit",
      cell: (row) => renderCell(row.dailyVideoLimit, "60px", "16px"),
    },
    {
      name: "PDF Limit",
      cell: (row) => renderCell(row.dailyPdfLimit, "60px", "16px"),
    },
    {
      name: "Status",
      cell: (row) =>
        renderCell(
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              row.isActive
                ? "bg-[#00FF0940] text-green-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {row.isActive ? "Active" : "Inactive"}
          </span>,
          "60px",
          "20px",
          true
        ),
    },
    {
      name: "Default",
      cell: (row) =>
        renderCell(
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              row.isDefault
                ? "bg-blue-100 text-blue-900"
                : "bg-gray-100 text-gray-800"
            }`}
          >
            {row.isDefault ? "Yes" : "No"}
          </span>,
          "60px",
          "20px",
          true
        ),
    },
    {
      name: "Actions",
      width: "120px",
      cell: (plan) =>
        renderCell(
          <div className="flex gap-2">
            <span
              className="text-[#00CA00] hover:text-green-700 hover:underline cursor-pointer"
              onClick={() =>
                navigate(paths.app.plans.editPlans.getHref(plan._id))
              }
              title="Edit Plan"
            >
              <i className="fas fa-edit mr-1"></i>
            </span>
            <span
              className="text-[#F60000] hover:text-red-700 hover:underline cursor-pointer"
              onClick={() => handleDeleteClick(plan._id)}
              title="Delete Plan"
            >
              <i className="fas fa-trash mr-1"></i>
            </span>
          </div>,
          "50px",
          "20px",
          true
        ),
      ignoreRowClick: true,
    },
  ];

  return (
    <div className="rounded-xl bg-white shadow-sm p-4 w-full h-[82vh] flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Plans</h2>
        <button
          className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
          onClick={() => navigate(paths.app.plans.addPlans.getHref())}
        >
          Add New Plan
        </button>
      </div>

      <div className="overflow-y-auto flex-1 mt-8">
        <DataTable
          columns={columns}
          data={loading ? loadingData : plans}
          striped
          highlightOnHover
          responsive
          noHeader
          persistTableHead
          pagination={false}
          sortServer={false}
        />
      </div>

      <ConfirmationModal
        open={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setSelectedPlanId(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Plan"
        description="Are you sure you want to delete this plan? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        loading={deleting}
      />
    </div>
  );
};

export default PlansTable;
