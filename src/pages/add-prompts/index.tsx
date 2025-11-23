import React, { useState, useRef } from "react";
import { ApiHandler } from "../../lib/ApiHandler";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { paths } from "../../config/paths";

const variableList = [
  "assistantName",
  "name",
  "age",
  "gender",
  "location",
  "height",
  "weight",
  "healthGoals",
  "dietaryPreferences",
  "allergies",
  "mealPreferences",
  "mealsPerDay",
  "dailyCalorieGoal",
  "engagementFrequency",
  "mainGoal",
  "weightLossGoal",
  "weightLossDuration",
  "userMessage",
  "timezone",
];

const AddPrompt = () => {
  const [formData, setFormData] = useState({
    name: "",
    key: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const navigate = useNavigate();

  const insertVariable = (variable: string) => {
    const textArea = textareaRef.current;
    const tag = `{{${variable}}}`;

    if (textArea) {
      const { selectionStart, selectionEnd } = textArea;
      const newMessage =
        formData.message.substring(0, selectionStart) +
        tag +
        formData.message.substring(selectionEnd);

      setFormData((prev) => ({ ...prev, message: newMessage }));

      // Move cursor after inserted text
      setTimeout(() => {
        textArea.focus();
        textArea.selectionStart = textArea.selectionEnd =
          selectionStart + tag.length;
      }, 0);
    } else {
      setFormData((prev) => ({ ...prev, message: prev.message + tag }));
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle Enter key in textarea to create new line
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const { selectionStart, selectionEnd } = e.currentTarget;
      const newMessage =
        formData.message.substring(0, selectionStart) +
        "\n" +
        formData.message.substring(selectionEnd);

      setFormData((prev) => ({ ...prev, message: newMessage }));

      // Move cursor to next line
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart =
            textareaRef.current.selectionEnd = selectionStart + 1;
        }
      }, 0);
    }
  };

  const validateForm = () => {
    if (!formData.name.trim()) {
      toast.error("Prompt name is required");
      return false;
    }
    if (!formData.key.trim()) {
      toast.error("Prompt key is required");
      return false;
    }
    if (!formData.message.trim()) {
      toast.error("Prompt message is required");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    try {
      await ApiHandler({
        method: "POST",
        url: "/admin/prompts/add",
        data: {
          name: formData.name.trim(),
          key: formData.key.trim(),
          message: formData.message.trim(),
        },
      });

      toast.success("Prompt created successfully");

      // Reset form
      setFormData({
        name: "",
        key: "",
        message: "",
      });

      // Navigate back to prompts list
      navigate(paths.app.prompt.root.getHref());
    } catch (err: any) {
      console.error("Error creating prompt:", err);
      const errorMessage =
        err?.response?.data?.message || "Failed to create prompt";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate(paths.app.prompt.root.getHref());
  };

  return (
    <div className="max-w-full mx-auto p-6 space-y-4 bg-white rounded-lg shadow-md min-h-[calc(90vh-60px)]">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <span
          onClick={handleCancel}
          className="text-gray-600 hover:text-gray-800 cursor-pointer"
          title="Back to Prompts"
        >
          <i className="fas fa-arrow-left mr-2 cursor-pointer"></i>
          Back
        </span>
        <h2 className="text-2xl font-semibold text-gray-800">Add New Prompt</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Prompt Name */}
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Prompt Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="Enter prompt name (e.g., friendly_wellness_chat)"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          />
        </div>

        {/* Prompt Key */}
        <div>
          <label
            htmlFor="key"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Prompt Key <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="key"
            name="key"
            value={formData.key}
            onChange={handleInputChange}
            placeholder="Enter prompt key (unique identifier)"
            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          />
        </div>

        {/* Variable buttons */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Available Variables (Click to insert)
          </label>
          <div className="flex flex-wrap gap-2 mb-4 p-3 bg-gray-50 rounded-md ">
            {variableList.map((variable) => (
              <span
                key={variable}
                // type="button"
                onClick={() => insertVariable(variable)}
                className="px-3 py-1 bg-blue-100 text-blue-800 rounded-md hover:bg-blue-200 text-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-disabled={loading}
              >
                {variable}
              </span>
            ))}
          </div>
        </div>

        {/* Prompt Message */}
        <div>
          <label
            htmlFor="message"
            className="block text-sm font-medium text-gray-700 mb-2"
          >
            Prompt Message <span className="text-red-500">*</span>
          </label>
          <div className="text-xs text-gray-500 mb-2">
            <i className="fas fa-info-circle mr-1"></i>
            Press Enter to create a new line. Use Shift+Enter for form
            submission.
          </div>
          <textarea
            ref={textareaRef}
            id="message"
            name="message"
            value={formData.message}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            rows={20}
            placeholder="Write your prompt message here..."
            className="w-full border border-gray-300 rounded-md p-3 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
            disabled={loading}
          />
          <div className="text-xs text-gray-500 mt-1">
            Characters: {formData.message.length}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={handleCancel}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className={`px-6 py-2 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              loading
                ? "bg-blue-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin mr-2"></i>
                Creating...
              </>
            ) : (
              <>
                <i className="fas fa-plus mr-2"></i>
                Create Prompt
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddPrompt;
