import React, { useState, useRef, useEffect } from "react";
import { ApiHandler } from "../../lib/ApiHandler";
import { toast } from "react-toastify";
import { useNavigate, useParams } from "react-router-dom";
import ConfirmationModal from "../../components/modals/ConfirmationModal";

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
  "reminderPreferences",
];

interface Prompt {
  _id: string;
  name: string;
  key: string;
  message: string;
  default: string; // Added default field
  status: "Active" | "Inactive";
  createdAt: string;
  updatedAt: string;
}

const EditPrompt = () => {
  const [formData, setFormData] = useState({
    name: "",
    key: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [originalData, setOriginalData] = useState<Prompt | null>(null);
  const [defaultMessage, setDefaultMessage] = useState(""); // New state for default message
  const [isEditMode, setIsEditMode] = useState(false);
  const [showEditConfirmModal, setShowEditConfirmModal] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  // Fetch existing prompt data
  useEffect(() => {
    const fetchPromptData = async () => {
      if (!id) {
        toast.error("Invalid prompt ID");
        navigate("/admin/prompts");
        return;
      }

      setFetchingData(true);
      try {
        const response = await ApiHandler<{ data: Prompt }>({
          method: "GET",
          url: `/admin/prompts/${id}`,
        });

        const promptData = response.data;
        setOriginalData(promptData);
        setDefaultMessage(promptData.default); // Store default message
        setFormData({
          name: promptData.name,
          key: promptData.key,
          message: promptData.message,
        });
      } catch (err: any) {
        console.error("Error fetching prompt:", err);
        const errorMessage =
          err?.response?.data?.message || "Failed to fetch prompt data";
        toast.error(errorMessage);
        navigate("/admin/promptTable");
      } finally {
        setFetchingData(false);
      }
    };

    fetchPromptData();
  }, [id, navigate]);

  const insertVariable = (variable: string) => {
    if (!isEditMode) return;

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
    if (!isEditMode) return;

    const { name, value } = e.target;

    // Prevent editing of key field
    if (name === "key") return;

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Handle Enter key in textarea to create new line
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (!isEditMode) return;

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

  // Check if form has changes (excluding key field)
  const hasChanges = () => {
    if (!originalData) return false;
    return (
      formData.name !== originalData.name ||
      formData.message !== originalData.message
    );
  };

  // Handle enabling edit mode
  const handleEnableEdit = () => {
    setShowEditConfirmModal(true);
  };

  const handleConfirmEnableEdit = () => {
    setIsEditMode(true);
    setShowEditConfirmModal(false);
    toast.info("Edit mode enabled");
  };

  const handleCancelEnableEdit = () => {
    setShowEditConfirmModal(false);
  };

  // NEW: Handle setting message to default
  const handleSetDefault = () => {
    if (!isEditMode || !defaultMessage) return;

    setFormData((prev) => ({ ...prev, message: defaultMessage }));
    toast.info("Message set to default value");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isEditMode) return;
    if (!validateForm()) return;

    if (!hasChanges()) {
      toast.info("No changes detected");
      return;
    }

    setLoading(true);
    try {
      await ApiHandler({
        method: "PUT",
        url: `/admin/prompts/${id}/update`,
        data: {
          name: formData.name.trim(),
          // Note: key is not included in the update data
          message: formData.message.trim(),
        },
      });

      toast.success("Prompt updated successfully");
      setIsEditMode(false);

      // Update original data to reflect changes (key remains unchanged)
      if (originalData) {
        setOriginalData({
          ...originalData,
          name: formData.name.trim(),
          message: formData.message.trim(),
          updatedAt: new Date().toISOString(),
        });
      }
    } catch (err: any) {
      console.error("Error updating prompt:", err);
      const errorMessage =
        err?.response?.data?.message || "Failed to update prompt";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    if (hasChanges() && isEditMode) {
      const confirmLeave = window.confirm(
        "You have unsaved changes. Are you sure you want to cancel editing?"
      );
      if (!confirmLeave) return;
    }

    // Reset form to original data
    if (originalData) {
      setFormData({
        name: originalData.name,
        key: originalData.key,
        message: originalData.message,
      });
    }

    setIsEditMode(false);
    toast.info("Edit mode disabled");
  };

  const handleReset = () => {
    if (!originalData || !isEditMode) return;

    // Removed confirmation - directly reset the form
    setFormData({
      name: originalData.name,
      key: originalData.key, // Key remains the same
      message: originalData.message,
    });
    toast.info("Form reset to original values");
  };

  if (fetchingData) {
    return (
      <div className="max-w-full mx-auto p-6 bg-white rounded-lg shadow-md min-h-[calc(90vh-60px)] flex items-center justify-center">
        <div className="text-center">
          <i className="fas fa-spinner fa-spin text-4xl text-blue-500 mb-4"></i>
          <p className="text-gray-600">Loading prompt data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-full mx-auto p-6 space-y-4 bg-white rounded-lg shadow-md min-h-[calc(90vh-60px)]">
      {/* Header */}
      {/* Header */}
      <div className="flex grid-2 justify-end items-center mb-6 gap-2">
        {/* <h2 className="text-xl font-semibold text-gray-800 flex justify-start">Edit Prompt</h2> */}
        <div className="flex justify-end gap-3">
          {!isEditMode ? (
            <>
              <button
                onClick={handleEnableEdit}
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={loading}
              >
                Enable Edit
              </button>
            </>
          ) : (
            <>
              {/* Set Default Button - Only visible in edit mode */}
              <button
                type="button"
                onClick={handleSetDefault}
                className="px-4 py-2 border border-purple-300 text-purple-700 rounded-md hover:bg-purple-50 focus:outline-none focus:ring-2 focus:ring-purple-500"
                disabled={loading || !defaultMessage}
                title="Set message to default value from database"
              >
                Set Default
              </button>

              {/* Disable Edit Button */}
              <button
                onClick={handleCancel}
                className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                disabled={loading}
              >
                Disable Edit
              </button>
            </>
          )}
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Prompt Name */}
        <div className="flex flex-grid gap-5">
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-left text-gray-700 mb-2"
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
              className={`w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                !isEditMode ? "bg-gray-100 cursor-not-allowed" : ""
              }`}
              disabled={!isEditMode || loading}
              readOnly={!isEditMode}
            />
          </div>

          {/* Prompt Key - Always disabled */}
          <div>
            <label
              htmlFor="key"
              className="block text-sm font-medium text-left text-gray-700 mb-2"
            >
              Prompt Key
            </label>
            <input
              type="text"
              id="key"
              name="key"
              value={formData.key}
              placeholder="Prompt key (unique identifier)"
              className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-100 cursor-not-allowed text-gray-600"
              disabled={true}
              readOnly={true}
              title="Key cannot be modified for security reasons"
            />
            <div className="text-xs text-gray-500 mt-1">
              <i className="fas fa-lock mr-1"></i>
              Key cannot be modified for security and consistency reasons
            </div>
          </div>
        </div>

        {/* Variable buttons */}
        <div>
          <label className="block text-sm font-medium text-gray-700 text-left mb-2">
            Available Variables{" "}
            {isEditMode ? "(Click to insert)" : "(View only)"}
          </label>
          <div className="flex flex-wrap gap-2 mb-4 p-3 bg-gray-50 rounded-md">
            {variableList.map((variable) => (
              <span
                key={variable}
                onClick={() => insertVariable(variable)}
                className={`px-3 py-1 rounded-md text-sm transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  isEditMode
                    ? "bg-[#696CFF1A] text-[#696CFF] hover:bg-[#696CFF4A] cursor-pointer"
                    : "bg-gray-200 text-gray-600 cursor-not-allowed"
                }`}
                aria-disabled={!isEditMode || loading}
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
            className="block text-sm font-medium text-gray-700  text-left  mb-2"
          >
            Prompt Message <span className="text-red-500">*</span>
          </label>
          {isEditMode && (
            <div className="text-xs text-gray-500 text-left mb-2">
              <i className="fas fa-info-circle mr-1"></i>
              Press Enter to create a new line. Use Shift+Enter for form
              submission.
            </div>
          )}
          <textarea
            ref={textareaRef}
            id="message"
            name="message"
            value={formData.message}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            rows={15}
            placeholder="Write your prompt message here..."
            className={`w-full border border-gray-300 rounded-md p-3 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm ${
              !isEditMode ? "bg-gray-100 cursor-not-allowed" : ""
            }`}
            disabled={!isEditMode || loading}
            readOnly={!isEditMode}
          />
          <div className="text-xs text-gray-500 mt-1">
            Characters: {formData.message.length}
            {originalData && (
              <p className="text-sm text-gray-500 mt-1">
                Last updated:{" "}
                {new Date(originalData.updatedAt).toLocaleString()}
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons - Only show when in edit mode */}
        {isEditMode && (
          <div className="flex justify-between items-center pt-4">
            <div className="flex gap-3">
              {hasChanges() && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 text-sm border border-orange-300 text-orange-700 rounded-md hover:bg-orange-50 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  disabled={loading}
                >
                  <i className="fas fa-undo mr-2"></i>
                  Reset Changes
                </button>
              )}
            </div>

            <div className="flex gap-3">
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
                disabled={loading || !hasChanges()}
                className={`px-6 py-2 text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  loading || !hasChanges()
                    ? "bg-blue-400 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}
              >
                {loading ? (
                  <>
                    <i className="fas fa-spinner fa-spin mr-2"></i>
                    Updating...
                  </>
                ) : (
                  <>
                    <i className="fas fa-save mr-2"></i>
                    Update Prompt
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </form>

      {/* Changes indicator - Only show when in edit mode */}
      {isEditMode && hasChanges() && (
        <div className="fixed bottom-4 right-4 bg-orange-100 border border-orange-300 text-orange-800 px-4 py-2 rounded-md shadow-md">
          <i className="fas fa-exclamation-triangle mr-2"></i>
          You have unsaved changes
        </div>
      )}

      {/* Confirmation Modal for enabling edit mode */}
      <ConfirmationModal
        open={showEditConfirmModal}
        onClose={handleCancelEnableEdit}
        onConfirm={handleConfirmEnableEdit}
        title="Enable Edit Mode"
        description="Are you sure you want to enable edit mode for this prompt?"
        confirmText="Enable"
        cancelText="Cancel"
        loading={false}
      />
    </div>
  );
};

export default EditPrompt;
