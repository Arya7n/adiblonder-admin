import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ApiHandler } from "../../lib/ApiHandler";
import { toast } from "react-toastify";
import { paths } from "../../config/paths";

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

const currencyOptions = [{ label: "USD", value: "USD" }];

const EditPlan: React.FC = () => {
  const { planId } = useParams<{ planId: string }>();
  const navigate = useNavigate();

  const [form, setForm] = useState<Omit<Plan, "_id" | "createdAt">>({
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
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!planId) {
      toast.error("Invalid plan ID");
      navigate(paths.app.plans.root.getHref());
      return;
    }

    const fetchPlan = async () => {
      setLoading(true);
      try {
        const response = await ApiHandler<any>({
          method: "GET",
          url: `/admin/plans/${planId}`,
        });

        console.log("Fetched plan data:", response);

        // Adjust if you get data wrapper:
        const planData = response.data ? response.data : response;

        setForm({
          name: planData.name,
          price: planData.price,
          currency: planData.currency,
          durationDays: planData.durationDays,
          dailyMessageLimit: planData.dailyMessageLimit,
          dailyImageLimit: planData.dailyImageLimit,
          dailyVideoLimit: planData.dailyVideoLimit,
          dailyPdfLimit: planData.dailyPdfLimit,
          dailyTokenLimit: planData.dailyTokenLimit,
          description: planData.description || "",
          isActive: planData.isActive,
          isDefault: planData.isDefault,
        });
      } catch (error) {
        console.error(error);
        toast.error("Failed to fetch plan data");
        navigate(paths.app.plans.root.getHref());
      } finally {
        setLoading(false);
      }
    };

    fetchPlan();
  }, [planId, navigate]);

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
    if (!planId) return; // safeguard

    setSubmitting(true);
    try {
      await ApiHandler({
        method: "PATCH",
        url: `/admin/plans/${planId}`,
        data: form,
      });
      toast.success("Plan updated successfully!");
      navigate(paths.app.plans.root.getHref());
    } catch (err: any) {
      if (err?.response?.data?.message) toast.error(err.response.data.message);
      else toast.error("Failed to update plan. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <div className="text-lg text-gray-600">Loading plan details...</div>
      </div>
    );
  }

  // Form JSX unchanged, same as you provided...

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-4 bg-white rounded shadow mt-5">
      <div>
        <h2 className="text-2xl font-bold">Edit Subscription Plan</h2>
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
          <h2 className="col-span-2 font-semibold text-lg  ">Basic Info</h2>
          <div>
            <label htmlFor="name" className="block mb-1 font-medium  text-left">
              Plan Name
            </label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Plan Name (e.g. Pro, Free)"
              required
              className="input w-full"
            />
          </div>
          <div>
            <label
              htmlFor="description"
              className="block mb-1 font-medium  text-left"
            >
              Plan Description
            </label>
            <input
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Plan Description"
              className="input w-full"
            />
          </div>
        </div>

        {/* Pricing & Duration */}
        <div className="grid md:grid-cols-3 gap-4 border border-gray-400 p-4 rounded-lg ">
          <h2 className="col-span-3 font-semibold text-lg ">
            Pricing & Duration
          </h2>
          <div>
            <label
              htmlFor="price"
              className="block mb-1 font-medium  text-left"
            >
              Price
            </label>
            <input
              id="price"
              name="price"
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
              htmlFor="currency"
              className="block mb-1 font-medium  text-left"
            >
              Currency
            </label>
            <select
              id="currency"
              name="currency"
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
              htmlFor="durationDays"
              className="block mb-1 font-medium  text-left"
            >
              Duration (Days)
            </label>
            <input
              id="durationDays"
              name="durationDays"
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
        <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg ">
          <h2 className="col-span-2 font-semibold text-lg  ">Daily Limits</h2>
          <div>
            <label
              htmlFor="dailyMessageLimit"
              className="block mb-1 font-medium  text-left"
            >
              Daily Message Limit
            </label>
            <input
              id="dailyMessageLimit"
              name="dailyMessageLimit"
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
              htmlFor="dailyImageLimit"
              className="block mb-1 font-medium  text-left"
            >
              Daily Image Limit
            </label>
            <input
              id="dailyImageLimit"
              name="dailyImageLimit"
              type="number"
              min={0}
              value={form.dailyImageLimit}
              onChange={handleChange}
              placeholder="Image Limit"
              required
              className="input w-full"
            />
            <div className="text-xs text-gray-500 mt-1  text-left">
              Allowed formats: png, jpeg, jpg, gif, webp
            </div>
          </div>
          <div>
            <label
              htmlFor="dailyVideoLimit"
              className="block mb-1 font-medium  text-left"
            >
              Daily Video Limit
            </label>
            <input
              id="dailyVideoLimit"
              name="dailyVideoLimit"
              type="number"
              min={0}
              value={form.dailyVideoLimit}
              onChange={handleChange}
              placeholder="Video Limit"
              required
              className="input w-full"
            />
            <div className="text-xs text-gray-500 mt-1  text-left">
              Allowed formats: mp4, webm, avi, mov, mkv
            </div>
          </div>
          <div>
            <label
              htmlFor="dailyPdfLimit"
              className="block mb-1 font-medium  text-left"
            >
              Daily PDF Limit
            </label>
            <input
              id="dailyPdfLimit"
              name="dailyPdfLimit"
              type="number"
              min={0}
              value={form.dailyPdfLimit}
              onChange={handleChange}
              placeholder="PDF Limit"
              required
              className="input w-full"
            />
            <div className="text-xs text-gray-500 mt-1  text-left">
              Allowed format: PDF
            </div>
          </div>
          <div>
            <label
              htmlFor="dailyTokenLimit"
              className="block mb-1 font-medium  text-left"
            >
              Daily Token Limit
            </label>
            <input
              id="dailyTokenLimit"
              name="dailyTokenLimit"
              type="number"
              min={0}
              value={form.dailyTokenLimit}
              onChange={handleChange}
              placeholder="Token Limit"
              className="input w-full"
            />
          </div>
        </div>

        {/* Status */}
        <div className="border border-gray-400 p-4 rounded-lg">
          <h2 className="font-semibold text-lg mb-2 ">Status</h2>
          <div className="flex gap-10 mb-4">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                name="isActive"
                type="checkbox"
                checked={form.isActive}
                onChange={handleChange}
              />
              <span className="text-sm  text-left">Active</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                name="isDefault"
                type="checkbox"
                checked={form.isDefault}
                onChange={handleChange}
              />
              <span className="text-sm  text-left">Set as Default</span>
            </label>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className={`bg-blue-600 text-white px-6 py-2 rounded font-semibold text-lg ${
              submitting ? "bg-gray-300" : "hover:bg-blue-700"
            }`}
          >
            {submitting ? "Updating..." : "Update Plan"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditPlan;
