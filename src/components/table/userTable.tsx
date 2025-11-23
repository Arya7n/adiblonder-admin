import React, { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { useDebounce } from "../../hooks/useDebounce";
import { ApiHandler } from "../../lib/ApiHandler";
import { useNavigate } from "react-router-dom";
import ConfirmationModal from "../modals/ConfirmationModal";
import { toast } from "react-toastify";
import { paths } from "../../config/paths";
import ChangePlan from "../modals/SubscriptionModal";
import { useTableSkeleton } from "../../hooks/tableLoadingAnimation";

interface Timezone {
  name: string;
  offset: number;
  dstOffset: number;
  lastUpdated: string;
}

interface User {
  _id: string;
  name: string;
  email?: string;
  phoneNumber: string;
  timezone: Timezone;
  todayChatCount: number;
  chatCount: number;
  age: number;
  gender: string;
  language: string;
  createdAt: string;
  height_cm: number;
  weight_kg: number;
  status: "active" | "inactive" | "blocked";
  totalTokens?: number;
  totalCost?: number;
  todayTotalTokens?: number;
  todayTotalCost?: number;
  subscriptions?: {
    plan?: {
      name: string;
    };
  };
}

const UserTable: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sortField, setSortField] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [total, setTotal] = useState(0);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(true); // Add loading state

  // New: Plan modal states
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [selectedUserIdForPlan, setSelectedUserIdForPlan] = useState<
    string | null
  >(null);

  const navigate = useNavigate();
  const { renderCell } = useTableSkeleton(loading);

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

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true); // Set loading true when fetching
        const response = await ApiHandler<{
          data: User[];
          pagination: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
          };
        }>({
          method: "GET",
          url: "/admin/users",
          params: {
            page,
            limit: perPage,
            search: debouncedSearch,
            sortField,
            sortOrder,
          },
        });

        setUsers(response.data || []);
        setTotal(response.pagination?.total || 0);
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false); // Set loading false after fetch completes
      }
    };
    fetchUsers();
  }, [page, perPage, debouncedSearch, sortField, sortOrder]);

  const handleDeleteClick = (userId: string) => {
    setSelectedUserId(userId);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedUserId) return;
    setDeleting(true);
    try {
      await ApiHandler({
        method: "DELETE",
        url: `/admin/users/${selectedUserId}/delete`,
      });
      setUsers((prev) => prev.filter((user) => user._id !== selectedUserId));
      setTotal((prev) => prev - 1);
      setDeleteModalOpen(false);
      toast.success("User deleted successfully");
    } catch (error) {
      console.error("Error deleting user:", error);
      toast.error("Failed to delete user");
    } finally {
      setDeleting(false);
      setSelectedUserId(null);
    }
  };

  const handleSort = (column: any, sortDirection: "asc" | "desc") => {
    setSortField(column.sortField || column.selector || "createdAt");
    setSortOrder(sortDirection);
    setPage(1);
  };

  // NEW: When plan is changed, update table immediately
  const handlePlanUpdated = (userId: string, newPlanName: string) => {
    setUsers((prev) =>
      prev.map((u) =>
        u._id === userId
          ? {
              ...u,
              subscriptions: {
                ...u.subscriptions,
                plan: { name: newPlanName },
              },
            }
          : u
      )
    );
  };

  const columns = [
    {
      name: "Sr. No",
      cell: (_: User, index: number) =>
        renderCell((page - 1) * perPage + index + 1, "60px", "16px"),
      width: "60px",
    },
    {
      name: "Name",
      selector: (row: User) => row.name,
      sortField: "name",
      sortable: true,
      cell: (row: User) => renderCell(<span>{row.name}</span>, "120px", "16px"),
    },
    {
      name: "Email",
      selector: (row: User) => row.email || "-",
      sortField: "email",
      sortable: true,
      width: "150px",
      cell: (row: User) =>
        renderCell(
          <span className="truncate">{row.email || "-"}</span>,
          "150px",
          "16px"
        ),
    },
    {
      name: "Plan",
      selector: (row: User) => row.subscriptions?.plan?.name || "-",
      sortable: true,
      sortField: "plan",
      cell: (row: User) =>
        renderCell(
          <span
            className="text-blue-500 hover:underline cursor-pointer"
            onClick={() => {
              setSelectedUserIdForPlan(row._id);
              setPlanModalOpen(true);
            }}
          >
            {row.subscriptions?.plan?.name || "No Plan"}
          </span>,
          "100px",
          "16px"
        ),
    },
    {
      name: "Chat Count",
      selector: (row: User) => row.chatCount || 0,
      sortField: "chatCount",
      sortable: true,
      cell: (user: User) =>
        renderCell(
          <span
            className="text-blue-500 hover:text-blue-700 cursor-pointer"
            onClick={() => navigate(`/admin/chats/${user._id}`)}
            title="View Chat"
          >
            {user.chatCount || 0}
          </span>,
          "80px",
          "16px"
        ),
      ignoreRowClick: true,
      // allowOverflow: true, 
      // button: true, 
    },
    {
      name: "Today's Chat",
      selector: (row: User) => row.todayChatCount || 0,
      sortField: "todayChatCount",
      sortable: true,
      cell: (row: User) =>
        renderCell(<span>{row.todayChatCount || 0}</span>, "80px", "16px"),
    },
    {
      name: "Time Zone",
      selector: (row: User) => row.timezone?.name || "UTC",
      cell: (row: User) =>
        renderCell(
          <span className="truncate">{row.timezone?.name || "UTC"}</span>,
          "100px",
          "16px"
        ),
    },
    {
      name: "Language",
      selector: (row: User) => row.language || "-",
      width: "80px",
      cell: (row: User) =>
        renderCell(<span>{row.language || "-"}</span>, "80px", "16px"),
    },
    {
      name: "Total Tokens",
      selector: (row: User) => row.totalTokens ?? "-",
      sortable: true,
      sortField: "totalTokens",
      cell: (row: User) =>
        renderCell(<span>{row.totalTokens ?? "-"}</span>, "100px", "16px"),
    },
    {
      name: "Total Cost ($)",
      selector: (row: User) =>
        row.totalCost !== undefined && row.totalCost !== null
          ? row.totalCost.toFixed(6)
          : "-",
      sortable: true,
      sortField: "totalCost",
      cell: (row: User) =>
        renderCell(
          <span>
            {row.totalCost !== undefined && row.totalCost !== null
              ? row.totalCost.toFixed(6)
              : "-"}
          </span>,
          "100px",
          "16px"
        ),
    },
    {
      name: "Today's Tokens",
      selector: (row: User) => row.todayTotalTokens ?? "-",
      sortable: true,
      sortField: "todayTotalTokens",
      cell: (row: User) =>
        renderCell(<span>{row.todayTotalTokens ?? "-"}</span>, "100px", "16px"),
    },
    {
      name: "Today's Cost ($)",
      selector: (row: User) =>
        row.todayTotalCost !== undefined && row.todayTotalCost !== null
          ? row.todayTotalCost.toFixed(6)
          : "-",
      sortable: true,
      sortField: "todayTotalCost",
      cell: (row: User) =>
        renderCell(
          <span>
            {row.todayTotalCost !== undefined && row.todayTotalCost !== null
              ? row.todayTotalCost.toFixed(6)
              : "-"}
          </span>,
          "100px",
          "16px"
        ),
    },
    {
      name: "Status",
      selector: (row: User) => row.status,
      cell: (row: User) =>
        renderCell(
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              row.status === "active"
                ? "bg-[#00FF0940] text-green-800"
                : row.status === "inactive"
                ? "bg-yellow-100 text-yellow-800"
                : "bg-red-100 text-red-800"
            }`}
          >
            {row.status}
          </span>,
          "80px",
          "20px",
          true
        ),
    },
    {
      name: "Actions",
      cell: (user: User) =>
        renderCell(
          <div className="flex gap-2">
            <span
              className="text-blue-500 hover:text-blue-700 hover:underline cursor-pointer"
              onClick={() => navigate(paths.app.userDetails.getHref(user._id))}
              title="View Details"
            >
              <i className="fas fa-eye mr-1"></i>
            </span>
            <span
              className="text-[#00CA00] hover:text-green-700 hover:underline cursor-pointer"
              onClick={() => navigate(paths.app.editUser.getHref(user._id))}
              title="Edit User"
            >
              <i className="fas fa-edit mr-1"></i>
            </span>
            <span
              className="text-[#F60000] hover:text-red-700 hover:underline cursor-pointer"
              onClick={() => handleDeleteClick(user._id)}
              title="Delete User"
            >
              <i className="fas fa-trash mr-1"></i>
            </span>
          </div>,
          "120px",
          "20px",
          true
        ),
      ignoreRowClick: true,
    },
  ];

  // Generate loading data for skeleton
  const loadingData = loading
    ? Array.from({ length: perPage }, (_, index) => ({
        _id: `loading-${index}`,
        name: "",
        email: "",
        phoneNumber: "",
        timezone: { name: "", offset: 0, dstOffset: 0, lastUpdated: "" },
        todayChatCount: 0,
        chatCount: 0,
        age: 0,
        gender: "",
        language: "",
        createdAt: "",
        height_cm: 0,
        weight_kg: 0,
        status: "active" as const,
      }))
    : [];

  return (
    <div className="rounded-xl bg-white shadow-sm p-4 w-full h-[82vh] flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Users</h2>
        <button
          className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
          onClick={() => navigate("/admin/users/add-user")}
          disabled={loading}
        >
          Add New User
        </button>
      </div>

      <div className="flex items-center mb-4 relative">
        <input
          placeholder="Search by name, email or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-xs border rounded px-3 py-2 text-sm"
          disabled={loading}
        />
        {search && !loading && (
          <span
            onClick={() => {
              setSearch("");
              setUsers([]);
              setPage(1);
            }}
            className="absolute ml-75 cursor-pointer text-gray-400 hover:text-gray-600"
            aria-label="Clear search"
          >
            <i className="fas fa-xmark text-base"></i>
          </span>
        )}
      </div>

      <div className="overflow-y-auto flex-1">
        <DataTable
          columns={columns}
          data={loading ? loadingData : users}
          pagination
          paginationServer
          paginationTotalRows={total}
          paginationDefaultPage={page}
          onChangeRowsPerPage={(perPage) => {
            if (!loading) {
              setPerPage(perPage);
              setPage(1);
            }
          }}
          onChangePage={(newPage) => !loading && setPage(newPage)}
          onSort={(column, sortDirection) =>
            !loading && handleSort(column, sortDirection)
          }
          sortServer
          defaultSortFieldId={1}
          paginationComponent={() => <div className="hidden" />}
          striped
          highlightOnHover={!loading}
          responsive
          noHeader
          persistTableHead
        />
      </div>

      <div className="mt-1">
        <div className="flex justify-between items-center text-sm text-gray-600">
          <div>
            {loading ? (
              <div className="h-4 w-48 bg-gray-200 rounded animate-pulse"></div>
            ) : (
              `Showing ${(page - 1) * perPage + 1} to ${Math.min(
                page * perPage,
                total
              )} of ${total} users`
            )}
          </div>
          {!loading && (
            <CustomPagination
              currentPage={page}
              rowCount={total}
              rowsPerPage={perPage}
              onChangePage={(newPage) => setPage(newPage)}
            />
          )}
          <div className="flex items-center gap-2">
            <span>Show</span>
            <select
              value={perPage}
              onChange={(e) => {
                if (!loading) {
                  setPerPage(Number(e.target.value));
                  setPage(1);
                }
              }}
              className="border rounded px-2 py-1"
              disabled={loading}
            >
              {[5, 10, 20, 50].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <span>users</span>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        open={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setSelectedUserId(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete User"
        description="Are you sure you want to delete this user? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        loading={deleting}
      />

      {/* Change Plan Modal */}
      {planModalOpen && selectedUserIdForPlan && (
        <div
          className="fixed inset-0 bg-black/30 bg-opacity-40 flex items-center justify-center z-50"
          onClick={() => setPlanModalOpen(false)} // closes modal on backdrop click
        >
          <div
            className="bg-white rounded-lg p-4 w-[500px]"
            onClick={(e) => e.stopPropagation()} // prevent close when clicking inside
          >
            <ChangePlan
              userId={selectedUserIdForPlan}
              onPlanChanged={(planName: string) => {
                handlePlanUpdated(selectedUserIdForPlan, planName);
                setPlanModalOpen(false);
              }}
            />
            <div className="flex justify-end mt-3">
              <button
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                onClick={() => setPlanModalOpen(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserTable;
