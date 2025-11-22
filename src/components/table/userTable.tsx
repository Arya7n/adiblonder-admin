

import React, { useEffect, useState } from 'react';
import DataTable from 'react-data-table-component';
import { useDebounce } from '../../hooks/useDebounce';
import { ApiHandler } from '../../lib/ApiHandler';
import { useNavigate } from 'react-router-dom';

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
  height_cm: number;
  weight_kg: number;
  status: 'active' | 'inactive' | 'blocked';
}

const UserTable: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [total, setTotal] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await ApiHandler<{
          data: User[];
          pagination: { total: number; page: number; limit: number; totalPages: number };
        }>({
          method: 'GET',
          url: '/admin/users',
          params: {
            page,
            limit: perPage,
            search: debouncedSearch,
          },
        });

        setUsers(response.data || []);
        setTotal(response.pagination.total || 0);
      } catch (error) {
        console.error('Error fetching users:', error);
      }
    };

    fetchUsers();
  }, [page, perPage, debouncedSearch]);

  const columns = [
    {
      name: 'Sr. No',
      cell: (_: User, index: number) => (page - 1) * perPage + index + 1,
      width: '80px',
    },
    {
      name: 'Name',
      selector: (row: User) => row.name,
      sortable: true,
    },
    {
      name: 'Email',
      selector: (row: User) => row.email || '-',
    },
    {
      name: 'Phone',
      selector: (row: User) => row.phoneNumber,
    },
    {
      name: 'Chat Count',
      selector: (row: User) => row.chatCount?.toString() || '-',
    },
    {
      name: "Today's Chat Count",
      selector: (row: User) => row.todayChatCount?.toString() || '-',
    },
    {
      name: 'Time Zone',
      selector: (row: User) => row.timezone?.name || 'UTC',
    },
    {
      name: 'Language',
      selector: (row: User) => row.language || '-',
    },
    {
      name: 'Status',
      selector: (row: User) => row.status,
      cell: (row: User) => (
        <span
          className={`px-2 py-1 rounded text-xs font-medium ${row.status === 'active'
            ? 'bg-green-100 text-green-800'
            : row.status === 'inactive'
              ? 'bg-yellow-100 text-yellow-800'
              : 'bg-red-100 text-red-800'
            }`}
        >
          {row.status}
        </span>
      ),
    },
    {
      name: 'Chat',
      cell: (user: User) => (
        <span
          className="text-blue-600 hover:text-indigo-600 hover:pointer"
          onClick={() => navigate(`/admin/chats/${user._id}`)}
          title="View Chat"
        >
          <i className="fas fa-eye"></i>
        </span>
      ),
      ignoreRowClick: true,
      allowOverflow: true,
      button: true,
    },
       {
      name: 'Edit',
      cell: (user: User) => (
        <span
          className="text-blue-500 hover:text-blue-700 hover:underline cursor-pointer"
          onClick={() => navigate(`/admin/users/edit-user/${user._id}`)}
          title="Edit User"
        >
          <i className="fas fa-edit"></i> Edit
        </span>
      ),
      ignoreRowClick: true,

    },
  ];

  return (
    <div className="rounded-xl border border-gray-100 bg-white text-gray-800 shadow-sm p-4 max-w-full ">
      <div className="flex justify-start items-center mb-4 relative  "><h2 className=' text-lg text-bold '>Users</h2>
        <button
          className='ml-250 justify-end text-bold bg-blue-600'
          onClick={() => navigate('/admin/users/add-user')}
        >
          +Add User
        </button>
      </div>
      <div className='flex justify-start items-center mb-4 relative '>
      <input
        placeholder="Search by name, email or phone..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-xs border  rounded px-3 py-2 text-sm"
      />
      {search && (
        <span
          onClick={() => {
            setSearch('');
            setUsers([]);
            setPage(1);
          }}
          className="absolute mt-4 transform -translate-y-1/2 flex items-center justify-center text-gray-400 hover:text-gray-600"
          aria-label="Clear search"
        >
          <i className="fas fa-xmark text-base mr-2"></i>
        </span>
      )}
      </div>

      <DataTable
        columns={columns}
        data={users}
        pagination
        paginationServer
        paginationPerPage={perPage}
        paginationTotalRows={total}
        onChangePage={(newPage) => setPage(newPage)}
        onChangeRowsPerPage={(newPerPage) => {
          setPerPage(newPerPage);
          setPage(1);
        }}
        striped
        highlightOnHover
        responsive
        noHeader
        persistTableHead
      />

      <div className="mt-4 flex justify-between items-center text-sm text-gray-600">
        <div>
          Showing {(page - 1) * perPage + 1} to{' '}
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
    </div>
  );
};

export default UserTable;
