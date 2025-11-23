import React, { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { useDebounce } from "../../hooks/useDebounce";
import { ApiHandler } from "../../lib/ApiHandler";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import ConfirmationModal from "../../components/modals/ConfirmationModal";
import { paths } from "../../config/paths";

interface Prompt {
  _id: string;
  name: string;
  key: string;
  message: string;
  status: "Active" | "Inactive";
  createdAt: string;
  updatedAt: string;
}

const PromptTable: React.FC = () => {
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedPromptId, setSelectedPromptId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const navigate = useNavigate();

  // Custom Pagination Component
  const CustomPagination = ({
    rowsPerPage,
    rowCount,
    onChangePage,
    currentPage,
  }: {
    rowsPerPage: number;
    rowCount: number;
    onChangePage: (page: number) => void;
    currentPage: number;
  }) => {
    const totalPages = Math.ceil(rowCount / rowsPerPage);

    const getVisiblePages = () => {
      const pages: number[] = [];
      if (totalPages <= 5) {
        for (let i = 1; i <= totalPages; i++) pages.push(i);
      } else {
        const start = Math.max(1, currentPage - 2);
        const end = Math.min(totalPages, currentPage + 2);
        for (let i = start; i <= end; i++) pages.push(i);
      }
      return pages;
    };

    const visiblePages = getVisiblePages();
    const isPrevDisabled = currentPage === 1;
    const isNextDisabled = currentPage === totalPages || totalPages === 0;

    return (
      <div className="flex justify-center items-center gap-2 mt-4">
        {/* Previous Arrow */}
        <span
          onClick={() => {
            if (!isPrevDisabled) onChangePage(currentPage - 1);
          }}
          aria-disabled={isPrevDisabled}
          className={`px-3 py-1 rounded fa fa-chevron-left ${
            isPrevDisabled
              ? "text-gray-400 cursor-not-allowed pointer-events-none bg-gray-100"
              : "bg-gray-200 hover:bg-gray-300 cursor-pointer"
          }`}
        ></span>

        {/* Visible Page Numbers */}
        {visiblePages.map((pageNum) => (
          <span
            key={pageNum}
            onClick={() => onChangePage(pageNum)}
            className={`px-3 py-1 rounded cursor-pointer ${
              pageNum === currentPage
                ? "bg-blue-500 text-white"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
          >
            {pageNum}
          </span>
        ))}

        {/* Ellipsis + Last Page */}
        {totalPages > 5 && currentPage + 2 < totalPages && <span>...</span>}
        {totalPages > 5 && currentPage + 2 < totalPages && (
          <span
            onClick={() => onChangePage(totalPages)}
            className={`px-3 py-1 rounded cursor-pointer ${
              currentPage === totalPages
                ? "bg-blue-500 text-white"
                : "bg-gray-200 hover:bg-gray-300"
            }`}
          >
            {totalPages}
          </span>
        )}

        {/* Next Arrow */}
        <span
          onClick={() => {
            if (!isNextDisabled) onChangePage(currentPage + 1);
          }}
          aria-disabled={isNextDisabled}
          className={`px-3 py-1 rounded fa fa-chevron-right ${
            isNextDisabled
              ? "text-gray-400 cursor-not-allowed pointer-events-none bg-gray-100"
              : "bg-gray-200 hover:bg-gray-300 cursor-pointer"
          }`}
        ></span>
      </div>
    );
  };

  // Fetch prompts effect
  useEffect(() => {
    const fetchPrompts = async () => {
      setLoading(true);
      try {
        const response = await ApiHandler<{
          data: Prompt[];
          pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
          };
        }>({
          method: "GET",
          url: "/admin/prompts",
          params: {
            page,
            limit: perPage,
            search: debouncedSearch,
          },
        });

        setPrompts(response.data || []);
        setTotal(response.pagination?.total || 0);
      } catch (error) {
        console.error("Error fetching prompts:", error);
        toast.error("Failed to fetch prompts");
      } finally {
        setLoading(false);
      }
    };

    fetchPrompts();
  }, [page, perPage, debouncedSearch]);

  // Delete handlers
  const handleDeleteClick = (promptId: string) => {
    setSelectedPromptId(promptId);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedPromptId) return;

    setDeleting(true);
    try {
      await ApiHandler({
        method: "DELETE",
        url: `/admin/prompts/${selectedPromptId}/delete`,
      });

      setPrompts((prev) =>
        prev.filter((prompt) => prompt._id !== selectedPromptId)
      );
      setTotal((prev) => prev - 1);
      setDeleteModalOpen(false);
      toast.success("Prompt deleted successfully");
    } catch (error) {
      console.error("Error deleting prompt:", error);
      toast.error("Failed to delete prompt");
    } finally {
      setDeleting(false);
      setSelectedPromptId(null);
    }
  };

  // Status toggle handler
  const handleStatusToggle = async (
    promptId: string,
    currentStatus: string
  ) => {
    setUpdatingStatus(promptId);
    try {
      const newStatus = currentStatus === "Active" ? "Inactive" : "Active";

      await ApiHandler({
        method: "PUT",
        url: `/admin/prompts/${promptId}/update`,
        data: {
          status: newStatus,
        },
      });

      // Update the local state
      setPrompts((prev) =>
        prev.map((prompt) =>
          prompt._id === promptId
            ? { ...prompt, status: newStatus as "Active" | "Inactive" }
            : prompt
        )
      );

      toast.success(`Prompt status updated to ${newStatus}`);
    } catch (error) {
      console.error("Error updating prompt status:", error);
      toast.error("Failed to update prompt status");
    } finally {
      setUpdatingStatus(null);
    }
  };

  // Truncate message for display
  const truncateMessage = (message: string, maxLength: number = 50) => {
    if (message.length <= maxLength) return message;
    return message.substring(0, maxLength) + "...";
  };

  // Define columns
  const columns = [
    {
      name: "Sr. No",
      cell: (_: Prompt, index: number) => (page - 1) * perPage + index + 1,
      width: "80px",
    },
    {
      name: "Name",
      selector: (row: Prompt) => row.name,
      sortable: true,
      wrap: true,
    },
    {
      name: "Key",
      selector: (row: Prompt) => row.key,
      sortable: true,
      wrap: true,
    },
    {
      name: "Message",
      selector: (row: Prompt) => row.message,
      cell: (row: Prompt) => (
        <div className="cursor-pointer hover:text-blue-600" title={row.message}>
          {truncateMessage(row.message)}
        </div>
      ),
      wrap: true,
      width: "300px",
    },
    {
      name: "Status",
      selector: (row: Prompt) => row.status,
      cell: (row: Prompt) => (
        <div className="flex items-center">
          <label className="relative inline-block w-12 h-6">
            <input
              type="checkbox"
              checked={row.status === "Active"}
              onChange={() => handleStatusToggle(row._id, row.status)}
              disabled={updatingStatus === row._id}
              className="sr-only"
            />
            <span
              className={`block w-12 h-6 rounded-full transition-colors duration-200 ${
                row.status === "Active" ? "bg-green-500" : "bg-gray-300"
              } ${
                updatingStatus === row._id
                  ? "opacity-50 cursor-not-allowed"
                  : "cursor-pointer"
              }`}
            >
              <span
                className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform duration-200 ${
                  row.status === "Active" ? "translate-x-6" : "translate-x-0"
                }`}
              />
            </span>
          </label>
          {updatingStatus === row._id && (
            <span className="ml-2 text-xs text-gray-500">Updating...</span>
          )}
        </div>
      ),
      ignoreRowClick: true,
      width: "150px",
    },
    {
      name: "Created At",
      selector: (row: Prompt) => row.createdAt,
      cell: (row: Prompt) => new Date(row.createdAt).toLocaleDateString(),
      sortable: true,
      width: "120px",
    },
    {
      name: "Actions",
      cell: (prompt: Prompt) => (
        <div className="flex gap-3">
          <span
            className="text-blue-500 hover:text-blue-700 hover:underline cursor-pointer"
            onClick={() =>
              navigate(paths.app.prompt.editPrompt.getHref(prompt._id))
            }
            title="Edit Prompt"
          >
            <i className="fas fa-edit mr-1"></i>
          </span>
          <span
            className="text-red-500 hover:text-red-700 hover:underline cursor-pointer"
            onClick={() => handleDeleteClick(prompt._id)}
            title="Delete Prompt"
          >
            <i className="fas fa-trash mr-1"></i>
          </span>
        </div>
      ),
      ignoreRowClick: true,
      width: "100px",
    },
  ];

  return (
    <div className="rounded-xl border border-gray-100 bg-white text-gray-800 shadow-sm p-4 max-w-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Prompts</h2>
        <button
          className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
          onClick={() => navigate(paths.app.prompt.addPrompt.getHref())}
        >
          + Add Prompt
        </button>
      </div>

      {/* Search */}
      <div className="flex items-center mb-4 relative">
        <input
          placeholder="Search by name, key or message..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-xs border rounded px-3 py-2 text-sm"
        />
        {search && (
          <span
            onClick={() => {
              setSearch("");
              setPage(1);
            }}
            className="absolute right-3 cursor-pointer text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
          >
            <i className="fas fa-xmark text-base"></i>
          </span>
        )}
      </div>

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={prompts}
        progressPending={loading}
        pagination
        paginationServer
        paginationTotalRows={total}
        paginationDefaultPage={page}
        onChangeRowsPerPage={(newPerPage) => {
          setPerPage(newPerPage);
          setPage(1);
        }}
        onChangePage={(newPage) => setPage(newPage)}
        paginationComponent={() => (
          <CustomPagination
            currentPage={page}
            rowCount={total}
            rowsPerPage={perPage}
            onChangePage={(newPage) => setPage(newPage)}
          />
        )}
        striped
        highlightOnHover
        responsive
        noHeader
        persistTableHead
      />

      {/* Footer Info */}
      <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
        <div>
          Showing {(page - 1) * perPage + 1} to{" "}
          {Math.min(page * perPage, total)} of {total} entries
        </div>
        <div className="flex items-center gap-2">
          <span>Show</span>
          <select
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setPage(1);
            }}
            className="border rounded px-2 py-1"
          >
            {[5, 10, 20, 50].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <span>entries</span>
        </div>
      </div>

      {/* Confirmation Modal */}
      <ConfirmationModal
        open={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setSelectedPromptId(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Prompt"
        description="Are you sure you want to delete this prompt? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        loading={deleting}
      />
    </div>
  );
};

export default PromptTable;
