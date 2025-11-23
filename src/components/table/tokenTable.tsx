import React, { useEffect, useState } from "react";
import DataTable from "react-data-table-component";
import { useDebounce } from "../../hooks/useDebounce";
import { ApiHandler } from "../../lib/ApiHandler";

interface TokenStatsRow {
  userId: string;
  name: string;
  email: string;
  phoneNumber: string;
  totalPromptTokens: number;
  totalCompletionTokens: number;
  totalTokens: number;
  totalCost: number;
  todayTotalTokens: number;
  todayTotalCost: number;
}

interface ApiResponse {
  data: TokenStatsRow[];
  pagination?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

const TokensTable: React.FC = () => {
  const [rows, setRows] = useState<TokenStatsRow[]>([]);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [sortField, setSortField] = useState<string>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchTokenStats = async () => {
      try {
        const response = await ApiHandler<ApiResponse>({
          method: "GET",
          url: "/admin/token-usage",
          params: {
            page,
            limit: perPage,
            search: debouncedSearch,
            sortField,
            sortOrder,
          },
        });

        setRows(response.data || []);

        if (
          response.pagination &&
          typeof response.pagination.total === "number"
        ) {
          setTotal(response.pagination.total);
        } else {
          setTotal(response.data?.length || 0);
        }
      } catch (error) {
        console.error("Failed to fetch token stats:", error);
      }
    };

    fetchTokenStats();
  }, [page, perPage, debouncedSearch, sortField, sortOrder]);

  const columns = [
    {
      name: "Sr. No",
      cell: (_: TokenStatsRow, index: number) =>
        (page - 1) * perPage + index + 1,
    },
    {
      name: "User",
      selector: (row: TokenStatsRow) => row.name,
    },
    {
      name: "Email",
      selector: (row: TokenStatsRow) => row.email || "-",
      sortable: true,
      sortField: "email",
    },
    {
      name: "Phone",
      selector: (row: TokenStatsRow) => row.phoneNumber || "-",
    },
    // {
    //   name: 'Total Prompt Tokens',
    //   selector: (row: TokenStatsRow) => row.totalPromptTokens,
    //   sortable: true,
    //   sortField: 'totalPromptTokens',
    //   width: '140px',
    // },
    // {
    //   name: 'Total Completion Tokens',
    //   selector: (row: TokenStatsRow) => row.totalCompletionTokens,
    //   sortable: true,
    //   sortField: 'totalCompletionTokens',
    //   width: '140px',
    // },
    {
      name: "Total Tokens",
      selector: (row: TokenStatsRow) => row.totalTokens,
      sortable: true,
      sortField: "totalTokens",
    },
    {
      name: "Total Cost",
      selector: (row: TokenStatsRow) => row.totalCost,
      cell: (row: TokenStatsRow) => <span>${row.totalCost.toFixed(5)}</span>,
    },
    {
      name: "Today Tokens",
      selector: (row: TokenStatsRow) => row.todayTotalTokens,
      sortable: true,
      sortField: "todayTotalTokens",
    },
    {
      name: "Today's Total Cost",
      selector: (row: TokenStatsRow) => row.todayTotalCost,
      cell: (row: TokenStatsRow) => (
        <span>${row.todayTotalCost.toFixed(5)}</span>
      ),
    },
  ];

  const handleSort = (column: any, sortDirection: "asc" | "desc") => {
    setSortField(column.sortField || column.selector || "name");
    setSortOrder(sortDirection);
    setPage(1);
  };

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

  return (
    <div className="rounded-xl bg-white shadow-sm p-4 w-full h-[82vh] flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold">Token Stats</h2>
      </div>
      <div className="flex items-center mb-4 relative">
        <input
          placeholder="Search by user, email or phone..."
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
          data={rows}
          pagination
          paginationServer
          paginationTotalRows={total}
          paginationDefaultPage={page}
          onChangeRowsPerPage={(num) => {
            setPerPage(num);
            setPage(1);
          }}
          onChangePage={(newPage) => setPage(newPage)}
          onSort={handleSort}
          sortServer
          defaultSortFieldId={1}
          paginationComponent={() => <div className="hidden" />}
          striped
          highlightOnHover
          responsive
          noHeader
          persistTableHead
        />
      </div>
      <div className="mt-1">
        <div className="flex justify-between items-center text-sm text-gray-600">
          <div>
            Showing {(page - 1) * perPage + 1} to{" "}
            {Math.min(page * perPage, total)} of {total} entries
          </div>
          <CustomPagination
            currentPage={page}
            rowCount={total}
            rowsPerPage={perPage}
            onChangePage={(newPage) => setPage(newPage)}
          />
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
      </div>
    </div>
  );
};

export default TokensTable;
