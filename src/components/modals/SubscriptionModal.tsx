import React, { useEffect, useState } from "react";
import Select from "react-select";
import ConfirmationModal from "../modals/ConfirmationModal";
import { ApiHandler } from "../../lib/ApiHandler";
import { toast } from "react-toastify";
import { getUserById } from "../../services/users";

interface PlanOption {
  label: string;
  value: string;
}

interface ChangePlanProps {
  userId: string;
  onPlanChanged?: (planName: string) => void;
}

const ChangePlan: React.FC<ChangePlanProps> = ({ userId, onPlanChanged }) => {
  const [plansOptions, setPlansOptions] = useState<PlanOption[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<PlanOption | null>(null);
  const [planName, setPlanName] = useState<string>("");
  const [planEndDate, setPlanEndDate] = useState<string>("");
  const [daysLeft, setDaysLeft] = useState<number | null>(null);
  const [userName, setUserName] = useState<string>("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fetchingUserPlan, setFetchingUserPlan] = useState(true); // Loading state for user plan
  const [fetchingPlans, setFetchingPlans] = useState(true); // Loading state for available plans

  // Fetch available plans
  useEffect(() => {
    const fetchPlans = async () => {
      try {
        setFetchingPlans(true);
        const response = await ApiHandler({
          method: "GET",
          url: "/admin/plans/",
        });

        const options = response.data.map((plan: any) => ({
          label: plan.name,
          value: plan._id,
        }));

        setPlansOptions(options);
      } catch (error) {
        console.error("Failed to fetch plans", error);
      } finally {
        setFetchingPlans(false);
      }
    };

    fetchPlans();
  }, []);

  // Fetch user's subscription info
  useEffect(() => {
    const fetchUserPlan = async () => {
      try {
        setFetchingUserPlan(true);
        const res = await getUserById(userId);

        // Get user data
        const userData = res.data;
        if (userData?.name) {
          setUserName(userData.name);
        }

        // Access the subscription data from the ROOT level
        const subscriptionData = res.subscription;

        if (subscriptionData && subscriptionData.isActive) {
          // Access plan information from subscriptionData.planId
          if (subscriptionData.planId?.name) {
            setPlanName(subscriptionData.planId.name);
          } else {
            setPlanName("No active plan");
          }

          if (subscriptionData.endDate) {
            const endDate = new Date(subscriptionData.endDate);
            setPlanEndDate(
              endDate.toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })
            );

            const today = new Date();
            const diffTime = endDate.getTime() - today.getTime();
            const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            setDaysLeft(daysRemaining > 0 ? daysRemaining : 0);
          } else {
            setPlanEndDate("");
            setDaysLeft(null);
          }
        } else {
          setPlanName("No active plan");
          setPlanEndDate("");
          setDaysLeft(null);
        }
      } catch (error) {
        console.error("Failed to fetch user plan", error);
        setPlanName("Error loading plan");
        setPlanEndDate("");
        setDaysLeft(null);
      } finally {
        setFetchingUserPlan(false);
      }
    };

    if (userId) {
      fetchUserPlan();
    }
  }, [userId]);

  const handleChange = (option: PlanOption | null) => {
    setSelectedPlan(option);
    if (option) {
      setConfirmOpen(true);
    }
  };

  const handleConfirmChange = async () => {
    if (!selectedPlan) return;

    try {
      setLoading(true);
      await ApiHandler({
        method: "PATCH",
        url: "/admin/subscription/",
        data: {
          userId,
          planId: selectedPlan.value,
        },
      });

      toast.success("Plan updated successfully!");
      setPlanName(selectedPlan.label);

      if (onPlanChanged) {
        onPlanChanged(selectedPlan.label);
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to update plan");
    } finally {
      setLoading(false);
      setConfirmOpen(false);
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
      <h2 className="text-lg font-semibold mb-3">Change Subscription Plan</h2>

      {/* User Name */}
      <div className="mb-4 pb-2 border-b border-gray-100">
        <p className="text-sm text-gray-600 ">
          <span className="font-medium">Managing subscription for:</span>{" "}
          {fetchingUserPlan ? (
            <span className="inline-block h-4 w-32 bg-gray-200 rounded animate-pulse align-middle"></span>
          ) : (
            <span className="text-gray-900 font-medium">
              {userName || "Unknown User"}
            </span>
          )}
        </p>
      </div>

      <div className="mb-3 space-y-1">
        <p className="text-left">
          <span className="font-medium">Current Plan:</span>{" "}
          {fetchingUserPlan ? (
            <span className="inline-block h-4 w-20 bg-gray-200 rounded animate-pulse align-middle"></span>
          ) : (
            <span className="text-blue-600">{planName}</span>
          )}
        </p>

        <p className="text-left">
          <span className="font-medium">End Date:</span>{" "}
          {fetchingUserPlan ? (
            <span className="inline-block h-4 w-32 bg-gray-200 rounded animate-pulse align-middle"></span>
          ) : planEndDate ? (
            planEndDate
          ) : (
            <span className="text-gray-500">-</span>
          )}
        </p>

        <p className="text-left">
          <span className="font-medium">Days Left:</span>{" "}
          {fetchingUserPlan ? (
            <span className="inline-block h-4 w-16 bg-gray-200 rounded animate-pulse align-middle"></span>
          ) : daysLeft !== null ? (
            <span className={daysLeft <= 5 ? "text-red-500 font-semibold" : ""}>
              {daysLeft} days
            </span>
          ) : (
            <span className="text-gray-500">-</span>
          )}
        </p>
      </div>

      <Select
        options={plansOptions}
        value={selectedPlan}
        onChange={handleChange}
        placeholder={fetchingPlans ? "Loading plans..." : "Select a new plan"}
        isSearchable
        isDisabled={fetchingPlans || fetchingUserPlan}
        isLoading={fetchingPlans}
      />

      {/* Confirmation Modal */}
      <ConfirmationModal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleConfirmChange}
        title="Confirm Plan Change"
        description={`Are you sure you want to change the plan to "${selectedPlan?.label}"?`}
        confirmText="Yes, Change"
        cancelText="Cancel"
        loading={loading}
      />
    </div>
  );
};

export default ChangePlan;
