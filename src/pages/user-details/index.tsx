// import React, { useEffect, useState } from 'react';
// import { useNavigate, useParams } from 'react-router-dom';
// import { ApiHandler } from '../../lib/ApiHandler';
// import {
//   FaUser,
//   FaWeight,
//   FaComments,
//   FaCog,
//   FaSlidersH,
//   FaUserCheck,
//   FaBell,
//   FaCalendarAlt
// } from 'react-icons/fa';
// import { paths } from '../../config/paths';

// interface Reminder {
//   enabled: boolean;
//   time?: string;   // for daily reminders
//   day?: string;    // for weekly reminders
// }

// interface ReminderPreferences {
//   morning: Reminder;
//   midday: Reminder;
//   evening: Reminder;
//   weekly: Reminder;
// }

// interface LastReminderSent {
//   morning?: string;
//   midday?: string;
//   evening?: string;
//   weekly?: string;
//   _id?: string;
// }

// interface Preferences {
//   notifications: boolean;
//   personalization: boolean;
//   dataSharing: boolean;
// }

// interface Metrics {
//   totalMessages: number;
//   lastMessageDate: string | null;
//   averageResponseTime: number;
// }

// interface Subscription {
//   status: string;
//   plan: string;
// }

// interface Timezone {
//   name: string;
//   offset: number;
//   dstOffset: number;
//   lastUpdated: string;
// }

// interface User {
//   _id: string;
//   name: string;
//   phoneNumber: string;
//   email?: string;
//   emailVerified: boolean;

//   age: number;
//   gender: string;
//   height_cm: number;
//   weight_kg: number;
//   language: string;
//   todayChatCount: number;

//   dietaryPreferences: string[];
//   healthGoals: string[];
//   dailyCalorieGoal: number;
//   mealPreferences: string[];
//   allergies: string[];

//   reminderPreferences: ReminderPreferences;
//   lastReminderSent: LastReminderSent;

//   preferences: Preferences;
//   metrics: Metrics;
//   subscription: Subscription;

//   timezone: Timezone;

//   lastActivity: string;
//   engagementFrequency: string;
//   status: 'active' | 'inactive' | 'blocked' | string;
//   isSubscribed: boolean;
//   registrationStep: string;
//   isRegistered: boolean;
//   awaitingButtonReply: boolean;
//   mainGoal: string | null;
//   weightLossGoal: string | null;
//   weightLossTimeframe: string | null;
//   mealsPerDay: number | null;
//   freeQuestion: string | null;
//   plan: string;

//   ai_response_enabled: boolean;

//   lastActive: string;
//   registrationDate: string;
//   createdAt: string;
//   updatedAt: string;

//   __v: number;
// }

// // Box container component for sections
// const Box: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
//   <div className="border border-gray-200 rounded-lg bg-white shadow-sm mb-6">
//     <div className="flex items-center px-4 py-3 bg-gray-100 border-b border-gray-200">
//       <span className="mr-2 text-lg ">{icon}</span>
//       <h3 className="text-lg font-semibold text-left text-gray-800">{title}</h3>
//     </div>
//     <div className="p-6 text-left">{children}</div>
//   </div>
// );

// const UserDetails: React.FC = () => {
//   const { id } = useParams<{ id: string }>();
//   const [user, setUser] = useState<User | null>(null);
//   const [loading, setLoading] = useState<boolean>(true);
//   const [error, setError] = useState<string | null>(null);

//   const navigate = useNavigate();

//   useEffect(() => {
//     const fetchUser = async () => {
//       if (!id) {
//         setError('User ID is missing');
//         setLoading(false);
//         return;
//       }
//       try {
//         const response = await ApiHandler<{
//           status: boolean;
//           data: User;
//         }>({
//           method: 'GET',
//           url: `/admin/users/${id}`,
//         });
//         setUser(response.data);
//       } catch {
//         setError('Failed to fetch user details');
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchUser();
//   }, [id]);

//   if (loading) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <p className="text-gray-700 text-lg font-medium">Loading user details...</p>
//       </div>
//     );
//   }

//   if (error || !user) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50">
//         <p className="text-red-600 text-lg font-semibold">{error || 'User not found'}</p>
//       </div>
//     );
//   }
//   // Helper for date formatting
//   const formatDate = (dateStr?: string | null) =>
//     dateStr ? new Date(dateStr).toLocaleString() : 'N/A';

//   return (
//     <div className="rounded-xl bg-white shadow-sm w-full h-[82vh] flex">
//       <div className="w-full overflow-y-auto mx-auto bg-white rounded-lg shadow-lg p-8">
//         <div className=' mb-4'>
//           <h2>User Details</h2>
//           <span
//             onClick={() => navigate(paths.app.users.getHref())}
//             className="text-gray-600 hover:text-gray-800 flex justify-start cursor-pointer"
//             title="Back"
//           >
//             <i className="fas fa-arrow-left mr-2 cursor-pointer" />Back
//           </span>
//         </div>
//         {/* Personal Information */}
//         <Box title="Personal Information" icon={<FaUser />}>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
//             <div><span className="font-semibold">Name:</span> {user.name || 'N/A'}</div>
//             <div>
//               <span className="font-semibold">Email:</span> {user.email || 'N/A'}{' '}
//               {!user.emailVerified && <span className="text-red-500 font-semibold">(Not Verified)</span>}
//             </div>
//             <div><span className="font-semibold">Phone Number:</span> {user.phoneNumber || 'N/A'}</div>
//             <div><span className="font-semibold">Language:</span> {user.language || 'N/A'}</div>
//             <div>
//               <span className="font-semibold">Status:</span>{' '}
//               <span
//                 className={`px-2 py-1 rounded-full text-xs font-medium ${user.status === 'active'
//                     ? 'bg-green-100 text-green-800'
//                     : user.status === 'inactive'
//                       ? 'bg-yellow-100 text-yellow-800'
//                       : 'bg-red-100 text-red-800'
//                   }`}
//               >
//                 {user.status}
//               </span>
//             </div>
//             <div>
//               <span className="font-semibold">Is Subscribed:</span>{' '}
//               {user.isSubscribed ? (
//                 <span className="text-green-600 font-semibold">Yes</span>
//               ) : (
//                 <span className="text-gray-500">No</span>
//               )}
//             </div>
//           </div>
//         </Box>

//         {/* Physical Information */}
//         <Box title="Physical Information" icon={<FaWeight />}>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
//             <div><span className="font-semibold">Age:</span> {user.age || 'N/A'}</div>
//             <div><span className="font-semibold">Gender:</span> {user.gender || 'N/A'}</div>
//             <div><span className="font-semibold">Height:</span> {user.height_cm ? `${user.height_cm} cm` : 'N/A'}</div>
//             <div><span className="font-semibold">Weight:</span> {user.weight_kg ? `${user.weight_kg} kg` : 'N/A'}</div>
//             <div><span className="font-semibold">Dietary Preferences:</span> {user.dietaryPreferences.length ? user.dietaryPreferences.join(', ') : 'None'}</div>
//             <div><span className="font-semibold">Health Goals:</span> {user.healthGoals.length ? user.healthGoals.join(', ') : 'None'}</div>
//             <div><span className="font-semibold">Daily Calorie Goal:</span> {user.dailyCalorieGoal ?? 'N/A'}</div>
//             <div><span className="font-semibold">Meal Preferences:</span> {user.mealPreferences.length ? user.mealPreferences.join(', ') : 'None'}</div>
//             <div><span className="font-semibold">Allergies:</span> {user.allergies.length ? user.allergies.join(', ') : 'None'}</div>
//           </div>
//         </Box>

//         {/* Chat Statistics */}
//         <Box title="Chat Statistics" icon={<FaComments />}>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
//             <div><span className="font-semibold">Total Messages:</span> {user.metrics?.totalMessages ?? 0}</div>
//             <div><span className="font-semibold">Last Message Date:</span> {formatDate(user.metrics?.lastMessageDate)}</div>
//             <div><span className="font-semibold">Average Response Time (s):</span> {user.metrics?.averageResponseTime ?? 'N/A'}</div>
//             <div><span className="font-semibold">Today's Chats:</span> {user.todayChatCount ?? 0}</div>
//           </div>
//         </Box>

//         {/* Subscription */}
//         <Box title="Subscription" icon={<FaUserCheck />}>
//           <div className="space-y-2 text-gray-700">
//             <div><span className="font-semibold">Status:</span> {user.subscription?.status || 'N/A'}</div>
//             <div><span className="font-semibold">Plan:</span> {user.subscription?.plan || 'N/A'}</div>
//           </div>
//         </Box>

//         {/* User Preferences */}
//         <Box title="User Preferences" icon={<FaSlidersH />}>
//           <div className="space-y-2 text-gray-700">
//             <div><span className="font-semibold">Notifications:</span> {user.preferences?.notifications ? 'Enabled' : 'Disabled'}</div>
//             <div><span className="font-semibold">Personalization:</span> {user.preferences?.personalization ? 'Enabled' : 'Disabled'}</div>
//             <div><span className="font-semibold">Data Sharing:</span> {user.preferences?.dataSharing ? 'Enabled' : 'Disabled'}</div>
//             <div><span className="font-semibold">AI Response Enabled:</span> {user.ai_response_enabled ? (<span className="text-green-600 font-semibold">Yes</span>) : 'No'}</div>
//           </div>
//         </Box>

//         {/* Reminder Preferences */}
//         <Box title="Reminder Preferences" icon={<FaBell />}>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
//             {['morning', 'midday', 'evening', 'weekly'].map(period => {
//               const reminder = user.reminderPreferences?.[period as keyof ReminderPreferences];
//               return (
//                 <div key={period}>
//                   <span className="capitalize font-semibold">{period}:</span> {reminder?.enabled ? reminder.time ?? reminder.day ?? 'Enabled' : 'Disabled'}
//                   {user.lastReminderSent?.[period as keyof LastReminderSent] && (
//                     <div className="text-sm text-gray-500">Last Sent: {formatDate(user.lastReminderSent[period as keyof LastReminderSent])}</div>
//                   )}
//                 </div>
//               );
//             })}
//           </div>
//         </Box>

//         {/* System Information & Timeline */}
//         <Box title="System Information & Timeline" icon={<FaCog />}>
//           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
//             <div><span className="font-semibold">User ID:</span> <code>{user._id}</code></div>
//             <div><span className="font-semibold">Timezone:</span> {user.timezone?.name || 'UTC'}</div>
//             <div><span className="font-semibold">Timezone Last Updated:</span> {formatDate(user.timezone?.lastUpdated)}</div>
//             <div><span className="font-semibold">Created At:</span> {formatDate(user.createdAt)}</div>
//             <div><span className="font-semibold">Updated At:</span> {formatDate(user.updatedAt)}</div>
//             <div><span className="font-semibold">Last Activity:</span> {formatDate(user.lastActivity)}</div>
//             <div><span className="font-semibold">Last Active:</span> {formatDate(user.lastActive)}</div>
//             <div><span className="font-semibold">Registration Date:</span> {formatDate(user.registrationDate)}</div>
//             <div><span className="font-semibold">Registration Step:</span> {user.registrationStep || 'N/A'}</div>
//             <div><span className="font-semibold">Engagement Frequency:</span> {user.engagementFrequency || 'N/A'}</div>
//             <div><span className="font-semibold">Plan:</span> {user.plan || 'N/A'}</div>
//             <div><span className="font-semibold">Awaiting Button Reply:</span> {user.awaitingButtonReply ? 'Yes' : 'No'}</div>
//           </div>
//         </Box>

//         {/* Goals & Questions */}
//         <Box title="Goals & Questions" icon={<FaCalendarAlt />}>
//           <div className="text-gray-700 space-y-2">
//             <div><span className="font-semibold">Main Goal:</span> {user.mainGoal || 'N/A'}</div>
//             <div><span className="font-semibold">Weight Loss Goal:</span> {user.weightLossGoal || 'N/A'}</div>
//             <div><span className="font-semibold">Weight Loss Timeframe:</span> {user.weightLossTimeframe || 'N/A'}</div>
//             <div><span className="font-semibold">Meals Per Day:</span> {user.mealsPerDay ?? 'N/A'}</div>
//             <div><span className="font-semibold">Free Question:</span> {user.freeQuestion || 'N/A'}</div>
//           </div>
//         </Box>

//         <div className="mt-8 flex justify-end">
//           <button
//             onClick={() => window.history.back()}
//             className="px-6 py-2 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 transition"
//           >
//             Back
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default UserDetails;

import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ApiHandler } from "../../lib/ApiHandler";
import {
  FaUser,
  FaWeight,
  FaComments,
  FaCog,
  FaSlidersH,
  FaUserCheck,
  FaBell,
  FaCalendarAlt,
} from "react-icons/fa";
import { paths } from "../../config/paths";

interface Reminder {
  enabled: boolean;
  time?: string;
  day?: string;
}

interface ReminderPreferences {
  morning: Reminder;
  midday: Reminder;
  evening: Reminder;
  weekly: Reminder;
}

interface LastReminderSent {
  morning?: string;
  midday?: string;
  evening?: string;
  weekly?: string;
  _id?: string;
}

interface Preferences {
  notifications: boolean;
  personalization: boolean;
  dataSharing: boolean;
}

interface Metrics {
  totalMessages: number;
  lastMessageDate: string | null;
  averageResponseTime: number;
}

interface SubscriptionSimple {
  status: string;
  plan: string;
}

interface Timezone {
  name: string;
  offset: number;
  dstOffset: number;
  lastUpdated: string;
}

interface PlanId {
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
  description?: string;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  __v: number;
}

interface SubscriptionFull {
  _id: string;
  userId: string;
  planId: PlanId;
  startDate: string;
  endDate: string;
  isActive: boolean;
  __v: number;
}

interface User {
  _id: string;
  name: string;
  phoneNumber: string;
  email?: string;
  emailVerified: boolean;
  age: number;
  gender: string;
  height_cm: number;
  weight_kg: number;
  language: string;
  todayChatCount: number;
  dietaryPreferences: string[];
  healthGoals: string[];
  dailyCalorieGoal: number;
  mealPreferences: string[];
  allergies: string[];
  reminderPreferences: ReminderPreferences;
  lastReminderSent: LastReminderSent;
  preferences: Preferences;
  metrics: Metrics;
  subscription: SubscriptionSimple;
  timezone: Timezone;
  lastActivity: string;
  engagementFrequency: string;
  status: "active" | "inactive" | "blocked" | string;
  isSubscribed: boolean;
  registrationStep: string;
  isRegistered: boolean;
  awaitingButtonReply: boolean;
  mainGoal: string | null;
  weightLossGoal: string | null;
  weightLossTimeframe: string | null;
  mealsPerDay: number | null;
  freeQuestion: string | null;
  plan: string;
  ai_response_enabled: boolean;
  lastActive: string;
  registrationDate: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

// Extra type for handling API response since you now get both user and subscription
interface APIResponse {
  status: boolean;
  data: User;
  subscription?: SubscriptionFull;
}

const Box: React.FC<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, icon, children }) => (
  <div className="border border-gray-200 rounded-lg bg-white shadow-sm mb-6">
    <div className="flex items-center px-4 py-3 bg-gray-100 border-b border-gray-200">
      <span className="mr-2 text-lg">{icon}</span>
      <h3 className="text-lg font-semibold text-left text-gray-800">{title}</h3>
    </div>
    <div className="p-6 text-left">{children}</div>
  </div>
);

const formatDate = (dateStr?: string | null) =>
  dateStr ? new Date(dateStr).toLocaleString() : "N/A";

const calculateDaysLeft = (endDate?: string) => {
  if (!endDate) return "N/A";
  const now = new Date();
  const end = new Date(endDate);
  const diffMs = end.getTime() - now.getTime();
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return diffDays > 0
    ? `${diffDays} day${diffDays !== 1 ? "s" : ""}`
    : "Expired";
};

const UserDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [subscriptionFull, setSubscriptionFull] =
    useState<SubscriptionFull | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      if (!id) {
        setError("User ID is missing");
        setLoading(false);
        return;
      }
      try {
        const response = await ApiHandler<APIResponse>({
          method: "GET",
          url: `/admin/users/${id}`,
        });
        setUser(response.data);
        // Subscription may be under response.subscription or response.data.subscription
        if (response.subscription && response.subscription.planId) {
          setSubscriptionFull(response.subscription);
        } else {
          setSubscriptionFull(null);
        }
      } catch {
        setError("Failed to fetch user details");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-700 text-lg font-medium">
          Loading user details...
        </p>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-red-600 text-lg font-semibold">
          {error || "User not found"}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-white shadow-sm w-full h-[82vh] flex">
      <div className="w-full overflow-y-auto mx-auto bg-white rounded-lg shadow-lg p-8">
        <div className="mb-4">
          <h2>User Details</h2>
          <span
            onClick={() => navigate(paths.app.users.getHref())}
            className="text-gray-600 hover:text-gray-800 flex justify-start cursor-pointer"
            title="Back"
          >
            <i className="fas fa-arrow-left mr-2 cursor-pointer" />
            Back
          </span>
        </div>

        {/* Personal Information */}
        <Box title="Personal Information" icon={<FaUser />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
            <div>
              <span className="font-semibold">Name:</span> {user.name || "N/A"}
            </div>
            <div>
              <span className="font-semibold">Email:</span>{" "}
              {user.email || "N/A"}{" "}
              {!user.emailVerified && (
                <span className="text-red-500 font-semibold">
                  (Not Verified)
                </span>
              )}
            </div>
            <div>
              <span className="font-semibold">Phone Number:</span>{" "}
              {user.phoneNumber || "N/A"}
            </div>
            <div>
              <span className="font-semibold">Language:</span>{" "}
              {user.language || "N/A"}
            </div>
            <div>
              <span className="font-semibold">Status:</span>{" "}
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  user.status === "active"
                    ? "bg-green-100 text-green-800"
                    : user.status === "inactive"
                    ? "bg-yellow-100 text-yellow-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {user.status}
              </span>
            </div>
            <div>
              <span className="font-semibold">Is Subscribed:</span>{" "}
              {user.isSubscribed ? (
                <span className="text-green-600 font-semibold">Yes</span>
              ) : (
                <span className="text-gray-500">No</span>
              )}
            </div>
          </div>
        </Box>

        {/* Physical Information */}
        <Box title="Physical Information" icon={<FaWeight />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
            <div>
              <span className="font-semibold">Age:</span> {user.age || "N/A"}
            </div>
            <div>
              <span className="font-semibold">Gender:</span>{" "}
              {user.gender || "N/A"}
            </div>
            <div>
              <span className="font-semibold">Height:</span>{" "}
              {user.height_cm ? `${user.height_cm} cm` : "N/A"}
            </div>
            <div>
              <span className="font-semibold">Weight:</span>{" "}
              {user.weight_kg ? `${user.weight_kg} kg` : "N/A"}
            </div>
            <div>
              <span className="font-semibold">Dietary Preferences:</span>{" "}
              {user.dietaryPreferences.length
                ? user.dietaryPreferences.join(", ")
                : "None"}
            </div>
            <div>
              <span className="font-semibold">Health Goals:</span>{" "}
              {user.healthGoals.length ? user.healthGoals.join(", ") : "None"}
            </div>
            <div>
              <span className="font-semibold">Daily Calorie Goal:</span>{" "}
              {user.dailyCalorieGoal ?? "N/A"}
            </div>
            <div>
              <span className="font-semibold">Meal Preferences:</span>{" "}
              {user.mealPreferences.length
                ? user.mealPreferences.join(", ")
                : "None"}
            </div>
            <div>
              <span className="font-semibold">Allergies:</span>{" "}
              {user.allergies.length ? user.allergies.join(", ") : "None"}
            </div>
          </div>
        </Box>

        {/* Chat Statistics */}
        <Box title="Chat Statistics" icon={<FaComments />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
            <div>
              <span className="font-semibold">Total Messages:</span>{" "}
              {user.metrics?.totalMessages ?? 0}
            </div>
            <div>
              <span className="font-semibold">Last Message Date:</span>{" "}
              {formatDate(user.metrics?.lastMessageDate)}
            </div>
            <div>
              <span className="font-semibold">Average Response Time (s):</span>{" "}
              {user.metrics?.averageResponseTime ?? "N/A"}
            </div>
            <div>
              <span className="font-semibold">Today's Chats:</span>{" "}
              {user.todayChatCount ?? 0}
            </div>
          </div>
        </Box>

        {/* Subscription */}
        <Box title="Subscription" icon={<FaUserCheck />}>
          {subscriptionFull && subscriptionFull.planId ? (
            <div className="space-y-2 text-gray-700">
              <div>
                <span className="font-semibold">Status:</span>{" "}
                {subscriptionFull.isActive ? (
                  <span className="text-green-600 font-semibold">Active</span>
                ) : (
                  <span className="text-red-600 font-semibold">Inactive</span>
                )}
              </div>
              <div>
                <span className="font-semibold">Plan Name:</span>{" "}
                {subscriptionFull.planId.name}
              </div>
              <div>
                <span className="font-semibold">Plan Price:</span>{" "}
                {`${subscriptionFull.planId.price} ${subscriptionFull.planId.currency}`}
              </div>
              <div>
                <span className="font-semibold">Duration:</span>{" "}
                {subscriptionFull.planId.durationDays
                  ? `${subscriptionFull.planId.durationDays} days`
                  : "N/A"}
              </div>
              <div>
                <span className="font-semibold">Start Date:</span>{" "}
                {formatDate(subscriptionFull.startDate)}
              </div>
              <div>
                <span className="font-semibold">End Date:</span>{" "}
                {formatDate(subscriptionFull.endDate)}
              </div>
              <div>
                <span className="font-semibold">Days Left:</span>{" "}
                {calculateDaysLeft(subscriptionFull.endDate)}
              </div>
              <div>
                <span className="font-semibold">Daily Message Limit:</span>{" "}
                {subscriptionFull.planId.dailyMessageLimit}
              </div>
              <div>
                <span className="font-semibold">Daily Image Limit:</span>{" "}
                {subscriptionFull.planId.dailyImageLimit}
              </div>
              <div>
                <span className="font-semibold">Daily Video Limit:</span>{" "}
                {subscriptionFull.planId.dailyVideoLimit}
              </div>
              <div>
                <span className="font-semibold">Daily PDF Limit:</span>{" "}
                {subscriptionFull.planId.dailyPdfLimit}
              </div>
              <div>
                <span className="font-semibold">Daily Token Limit:</span>{" "}
                {subscriptionFull.planId.dailyTokenLimit}
              </div>
              <div>
                <span className="font-semibold">Description:</span>{" "}
                {subscriptionFull.planId.description ?? "N/A"}
              </div>
            </div>
          ) : (
            <div className="space-y-2 text-gray-700">
              <div>
                <span className="font-semibold">Status:</span>{" "}
                {user.subscription?.status || "N/A"}
              </div>
              <div>
                <span className="font-semibold">Plan:</span>{" "}
                {user.subscription?.plan || "N/A"}
              </div>
            </div>
          )}
        </Box>

        {/* User Preferences */}
        <Box title="User Preferences" icon={<FaSlidersH />}>
          <div className="space-y-2 text-gray-700">
            <div>
              <span className="font-semibold">Notifications:</span>{" "}
              {user.preferences?.notifications ? "Enabled" : "Disabled"}
            </div>
            <div>
              <span className="font-semibold">Personalization:</span>{" "}
              {user.preferences?.personalization ? "Enabled" : "Disabled"}
            </div>
            <div>
              <span className="font-semibold">Data Sharing:</span>{" "}
              {user.preferences?.dataSharing ? "Enabled" : "Disabled"}
            </div>
            <div>
              <span className="font-semibold">AI Response Enabled:</span>{" "}
              {user.ai_response_enabled ? (
                <span className="text-green-600 font-semibold">Yes</span>
              ) : (
                "No"
              )}
            </div>
          </div>
        </Box>

        {/* Reminder Preferences */}
        <Box title="Reminder Preferences" icon={<FaBell />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
            {["morning", "midday", "evening", "weekly"].map((period) => {
              const reminder =
                user.reminderPreferences?.[period as keyof ReminderPreferences];
              return (
                <div key={period}>
                  <span className="capitalize font-semibold">{period}:</span>{" "}
                  {reminder?.enabled
                    ? reminder.time ?? reminder.day ?? "Enabled"
                    : "Disabled"}
                  {user.lastReminderSent?.[
                    period as keyof LastReminderSent
                  ] && (
                    <div className="text-sm text-gray-500">
                      Last Sent:{" "}
                      {formatDate(
                        user.lastReminderSent[period as keyof LastReminderSent]
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Box>

        {/* System Information & Timeline */}
        <Box title="System Information & Timeline" icon={<FaCog />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
            <div>
              <span className="font-semibold">User ID:</span>{" "}
              <code>{user._id}</code>
            </div>
            <div>
              <span className="font-semibold">Timezone:</span>{" "}
              {user.timezone?.name || "UTC"}
            </div>
            <div>
              <span className="font-semibold">Timezone Last Updated:</span>{" "}
              {formatDate(user.timezone?.lastUpdated)}
            </div>
            <div>
              <span className="font-semibold">Created At:</span>{" "}
              {formatDate(user.createdAt)}
            </div>
            <div>
              <span className="font-semibold">Updated At:</span>{" "}
              {formatDate(user.updatedAt)}
            </div>
            <div>
              <span className="font-semibold">Last Activity:</span>{" "}
              {formatDate(user.lastActivity)}
            </div>
            <div>
              <span className="font-semibold">Last Active:</span>{" "}
              {formatDate(user.lastActive)}
            </div>
            <div>
              <span className="font-semibold">Registration Date:</span>{" "}
              {formatDate(user.registrationDate)}
            </div>
            <div>
              <span className="font-semibold">Registration Step:</span>{" "}
              {user.registrationStep || "N/A"}
            </div>
            <div>
              <span className="font-semibold">Engagement Frequency:</span>{" "}
              {user.engagementFrequency || "N/A"}
            </div>
            <div>
              <span className="font-semibold">Plan:</span> {user.plan || "N/A"}
            </div>
            <div>
              <span className="font-semibold">Awaiting Button Reply:</span>{" "}
              {user.awaitingButtonReply ? "Yes" : "No"}
            </div>
          </div>
        </Box>

        {/* Goals & Questions */}
        <Box title="Goals & Questions" icon={<FaCalendarAlt />}>
          <div className="text-gray-700 space-y-2">
            <div>
              <span className="font-semibold">Main Goal:</span>{" "}
              {user.mainGoal || "N/A"}
            </div>
            <div>
              <span className="font-semibold">Weight Loss Goal:</span>{" "}
              {user.weightLossGoal ?? "N/A"}
            </div>
            <div>
              <span className="font-semibold">Weight Loss Timeframe:</span>{" "}
              {user.weightLossTimeframe || "N/A"}
            </div>
            <div>
              <span className="font-semibold">Meals Per Day:</span>{" "}
              {user.mealsPerDay ?? "N/A"}
            </div>
            <div>
              <span className="font-semibold">Free Question:</span>{" "}
              {user.freeQuestion || "N/A"}
            </div>
          </div>
        </Box>

        <div className="mt-8 flex justify-end">
          <button
            onClick={() => window.history.back()}
            className="px-6 py-2 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-100 transition"
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserDetails;
