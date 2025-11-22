import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Button from '../ui/Button';
import { login } from '../../services/users';
import { setAdminToken } from '../../utils/storage';

const LoginForm: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await login(email, password);
      if (response && response.token) {
        setAdminToken(response.token);
        // Redirect or update UI after successful login
        window.location.href = '/admin'; // example redirect
      } else {
        setError('Invalid login response');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const togglePassword = () => setShowPassword((prev) => !prev);

  return (
    <div className="w-full max-w-md bg-white/80 shadow-2xl rounded-2xl p-10">
      <h2 className="text-3xl font-semibold text-gray-800 text-center mb-8">Admin Login</h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Email */}
        <div className="flex flex-col text-left w-full">
          <label className="mb-1 text-sm font-medium text-gray-700">Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="Enter your email"
            className="p-3 rounded-md border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          />
        </div>

        {/* Password */}
        <div className="flex flex-col text-left w-full relative">
          <label className="mb-1 text-sm font-medium text-gray-700">Password:</label>
          <input
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter your password"
            className="p-3 pr-10 rounded-md border border-gray-300 text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          />
          <div
            className="absolute right-3 top-[39px] cursor-pointer text-gray-500 hover:text-gray-700 transition"
            onClick={togglePassword}
          >
            {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
          </div>
        </div>

        {error && (
          <div className="text-red-600 text-sm font-medium text-left mb-2">
            {error}
          </div>
        )}

        {/* Submit button */}
        <Button
          type="submit"
          className="w-full mt-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-md transition duration-200"
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Login'}
        </Button>
      </form>
    </div>
  );
};

export default LoginForm;
