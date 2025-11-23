import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ApiHandler } from "../../lib/ApiHandler";
import { toast } from "react-toastify";
import { paths } from "../../config/paths";

const defaultPlan = {
  name: "",
  price: 0,
  currency: "USD",
  durationDays: 30,
  dailyMessageLimit: 10,
  dailyImageLimit: 2,
  dailyVideoLimit: 1,
  dailyPdfLimit: 1,
  dailyTokenLimit: 10000,
  description: "",
  isActive: true,
  isDefault: false,
};

const currencyOptions = [
  { label: "USD", value: "USD" },
  // Add more currencies here if needed
];

const AddPlans: React.FC = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ ...defaultPlan });
  const [loading, setLoading] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      setForm((prev) => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else if (type === "number") {
      setForm((prev) => ({
        ...prev,
        [name]: Number(value),
      }));
    } else {
      setForm((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await ApiHandler({
        method: "POST",
        url: "/admin/plans/",
        data: form,
      });
      toast.success("Plan created successfully!");
      navigate(paths.app.plans.root.getHref());
    } catch (err: any) {
      if (err?.response?.data?.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Failed to create plan. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-4 bg-white rounded shadow mt-5">
      <div>
        <h2 className="text-2xl font-bold">Add Subscription Plan</h2>
        <span
          onClick={() => navigate(paths.app.plans.root.getHref())}
          className="text-gray-600 hover:text-gray-800 flex justify-start cursor-pointer mt-2"
          title="Back"
        >
          <i className="fas fa-arrow-left mr-2 cursor-pointer" /> Back
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="p-6 space-y-8 bg-white rounded shadow"
      >
        {/* Basic Info */}
        <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
          <h2 className="col-span-2 font-semibold text-lg">Basic Info</h2>
          <div>
            <label className="block mb-1 font-medium text-left" htmlFor="name">
              Plan Name
            </label>
            <input
              name="name"
              id="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Plan Name (e.g. Pro, Free)"
              required
              className="input w-full"
            />
          </div>
          <div>
            <label
              className="block mb-1 font-medium text-left"
              htmlFor="description"
            >
              Plan Description
            </label>
            <input
              name="description"
              id="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Plan Description"
              className="input w-full"
            />
          </div>
        </div>

        {/* Pricing & Duration */}
        <div className="grid md:grid-cols-3 gap-4 border border-gray-400 p-4 rounded-lg">
          <h2 className="col-span-3 font-semibold text-lg text-left">
            Pricing & Duration
          </h2>
          <div>
            <label className="block mb-1 font-medium text-left" htmlFor="price">
              Price
            </label>
            <input
              name="price"
              id="price"
              type="number"
              min={0}
              value={form.price}
              onChange={handleChange}
              placeholder="Price"
              required
              className="input w-full"
            />
          </div>
          <div>
            <label
              className="block mb-1 font-medium text-left"
              htmlFor="currency"
            >
              Currency
            </label>
            <select
              name="currency"
              id="currency"
              value={form.currency}
              onChange={handleChange}
              className="input w-full"
            >
              {currencyOptions.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              className="block mb-1 font-medium text-left"
              htmlFor="durationDays"
            >
              Duration (Days)
            </label>
            <input
              name="durationDays"
              id="durationDays"
              type="number"
              min={1}
              value={form.durationDays}
              onChange={handleChange}
              placeholder="Duration (days)"
              required
              className="input w-full"
            />
          </div>
        </div>

        {/* Limits */}
        <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
          <h2 className="col-span-2 font-semibold text-lg text-left">
            Daily Limits
          </h2>
          <div>
            <label
              className="block mb-1 font-medium text-left"
              htmlFor="dailyMessageLimit"
            >
              Daily Message Limit
            </label>
            <input
              name="dailyMessageLimit"
              id="dailyMessageLimit"
              type="number"
              min={0}
              value={form.dailyMessageLimit}
              onChange={handleChange}
              placeholder="Message Limit"
              required
              className="input w-full"
            />
          </div>
          <div>
            <label
              className="block mb-1 font-medium text-left"
              htmlFor="dailyImageLimit"
            >
              Daily Image Limit
            </label>
            <input
              name="dailyImageLimit"
              id="dailyImageLimit"
              type="number"
              min={0}
              value={form.dailyImageLimit}
              onChange={handleChange}
              placeholder="Image Limit"
              required
              className="input w-full"
            />
            <div className="text-xs text-gray-500 mt-1 text-left">
              Allowed formats: png, jpeg, jpg, gif, webp
            </div>
          </div>
          <div>
            <label
              className="block mb-1 font-medium text-left"
              htmlFor="dailyVideoLimit"
            >
              Daily Video Limit
            </label>
            <input
              name="dailyVideoLimit"
              id="dailyVideoLimit"
              type="number"
              min={0}
              value={form.dailyVideoLimit}
              onChange={handleChange}
              placeholder="Video Limit"
              required
              className="input w-full"
            />
            <div className="text-xs text-gray-500 mt-1 text-left">
              Allowed formats: mp4, webm, avi, mov, mkv
            </div>
          </div>
          <div>
            <label
              className="block mb-1 font-medium text-left"
              htmlFor="dailyPdfLimit"
            >
              Daily PDF Limit
            </label>
            <input
              name="dailyPdfLimit"
              id="dailyPdfLimit"
              type="number"
              min={0}
              value={form.dailyPdfLimit}
              onChange={handleChange}
              placeholder="PDF Limit"
              required
              className="input w-full"
            />
            <div className="text-xs text-gray-500 mt-1 text-left">
              Allowed formats: PDF
            </div>
          </div>
          <div>
            <label
              className="block mb-1 font-medium text-left"
              htmlFor="dailyTokenLimit"
            >
              Daily Token Limit
            </label>
            <input
              name="dailyTokenLimit"
              id="dailyTokenLimit"
              type="number"
              min={0}
              value={form.dailyTokenLimit}
              onChange={handleChange}
              placeholder="Token Limit"
              className="input w-full"
            />
          </div>
        </div>

        {/* Activation Statuses & Submit */}
        <div className="border border-gray-400 p-4 rounded-lg">
          <h2 className="font-semibold text-lg mb-2 text-left">Status</h2>
          <div className="flex gap-10 mb-4">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                name="isActive"
                type="checkbox"
                checked={form.isActive}
                onChange={handleChange}
              />
              <span className="text-sm text-left">Active</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                name="isDefault"
                type="checkbox"
                checked={form.isDefault}
                onChange={handleChange}
              />
              <span className="text-sm text-left">Set as Default</span>
            </label>
          </div>
          <button
            type="submit"
            disabled={loading}
            className={`bg-blue-600 text-white px-6 py-2 rounded font-semibold text-lg ${
              loading ? "bg-gray-300" : "hover:bg-blue-700"
            }`}
          >
            {loading ? "Creating..." : "Create Plan"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddPlans;
