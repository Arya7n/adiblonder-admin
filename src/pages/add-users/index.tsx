// import React, { useState, useEffect } from 'react';
// import SelectableField from '../../components/react-select/selectableFields';
// import {
//   dietaryOptions,
//   healthGoalOptions,
//   allergyOptions,
//   mealPreferenceOptions,
//   mainGoalOptions,
//   timeframeOptions,
//   mealsPerDayOptions
// } from '../../constants/userOptions';
// import { rawTimezones, timezoneOptions } from '../../constants/timezoneOptions';
// import { ApiHandler } from '../../lib/ApiHandler';
// import { useNavigate } from 'react-router-dom';
// import { paths } from '../../config/paths';
// import { toast } from 'react-toastify';

// type Option = { label: string, value: string };

// const defaultReminderPreferences = {
//   morning: { enabled: true, time: '07:30' },
//   midday: { enabled: true, time: '11:00' },
//   evening: { enabled: true, time: '18:30' },
//   weekly: { enabled: true, day: 'Sunday', time: '10:00' },
// };

// const AddUserForm: React.FC = () => {
//   const [form, setForm] = useState<any>({
//     name: '',
//     email: '',
//     phoneNumber: '',
//     language: 'en',
//     age: '',
//     gender: '',
//     height_cm: '',
//     weight_kg: '',
//     dietaryPreferences: [],
//     healthGoals: [],
//     allergies: [],
//     mealPreferences: [],
//     dailyCalorieGoal: '',
//     mainGoal: '',
//     weightLossGoal: '',
//     weightLossTimeframe: '',
//     mealsPerDay: '',
//     timezone: null,
//     reminderPreferences: { ...defaultReminderPreferences },
//     planId: '', // ✅ matches backend schema
//   });

//   const [plansOptions, setPlansOptions] = useState<Option[]>([]);
//   const Navigate = useNavigate();

//   // Fetch plans from API
//   useEffect(() => {
//     const fetchPlans = async () => {
//       try {
//         const response = await ApiHandler({
//           method: 'GET',
//           url: '/admin/plans/',
//         });
//         const options = response.data.map((plan: any) => ({
//           label: plan.name,
//           value: plan._id,
//         }));
//         setPlansOptions(options);
//       } catch (error) {
//         console.error('Failed to fetch plans', error);
//       }
//     };
//     fetchPlans();
//   }, []);

//   const handleTimezoneSelect = (name: string, selected: Option | null) => {
//     if (selected) {
//       const tz = rawTimezones.find(tz => tz.name === selected.value);
//       if (tz) {
//         setForm({
//           ...form,
//           [name]: {
//             name: tz.name,
//             offset: tz.offset,
//             dstOffset: tz.dstOffset,
//             lastUpdated: new Date().toISOString(),
//           }
//         });
//       } else {
//         setForm({ ...form, [name]: null });
//       }
//     } else {
//       setForm({ ...form, [name]: null });
//     }
//   };

//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
//     const { name, value } = e.target;
//     setForm({ ...form, [name]: value });
//   };

//   const getSelectedOptions = (optionList: Option[], selected: string[]) =>
//     optionList.filter(opt => selected.includes(opt.value));

//   const getSelectedOption = (optionList: Option[], selected: any) => {
//     if (!selected) return null;
//     if (typeof selected === 'string') {
//       return optionList.find(opt => opt.value === selected) || null;
//     }
//     if (typeof selected === 'object' && selected.name) {
//       return optionList.find(opt => opt.value === selected.name) || null;
//     }
//     return null;
//   };

//   const handleSelectChange = (field: string, selected: Option[] | null) => {
//     setForm({ ...form, [field]: selected ? selected.map(s => s.value) : [] });
//   };

//   const handleSingleSelect = (field: string, selected: Option | null) => {
//     setForm({ ...form, [field]: selected?.value || '' });
//   };

//   // ✅ Plan select updates planId
//   const handlePlanSelect = (selected: Option | null) => {
//     setForm({ ...form, planId: selected?.value || '' });
//   };

//   // ✅ Get selected plan option for dropdown
//   const getSelectedPlanOption = () => {
//     if (!form.planId) return null;
//     return plansOptions.find(opt => opt.value === form.planId) || null;
//   };

//   const handleReminderToggle = (type: string) => {
//     setForm({
//       ...form,
//       reminderPreferences: {
//         ...form.reminderPreferences,
//         [type]: {
//           ...form.reminderPreferences[type],
//           enabled: !form.reminderPreferences[type].enabled,
//         },
//       },
//     });
//   };

//   const handleReminderTime = (type: string, key: string, value: string) => {
//     setForm({
//       ...form,
//       reminderPreferences: {
//         ...form.reminderPreferences,
//         [type]: {
//           ...form.reminderPreferences[type],
//           [key]: value,
//         },
//       },
//     });
//   };

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     try {
//       await ApiHandler({
//         method: 'POST',
//         url: '/admin/users/store',
//         data: form, // ✅ now contains planId field
//       });

//       toast.success('User added successfully');
//       Navigate(paths.app.users.getHref());
//     } catch (err) {
//       console.error(err);
//       toast.error('Failed to add user');
//     }
//   };

//   return (
//     <div className="max-w-6xl mx-auto p-6 space-y-4 bg-white rounded shadow">
//       <div>
//         <h2>Add User</h2>
//         <span
//           onClick={() => Navigate(paths.app.users.getHref())}
//           className="text-gray-600 hover:text-gray-800 flex justify-start cursor-pointer"
//           title="Back"
//         >
//           <i className="fas fa-arrow-left mr-2 cursor-pointer" />Back
//         </span>
//       </div>
//       <form onSubmit={handleSubmit} className="max-w-6xl mx-auto p-6 space-y-8 bg-white rounded shadow">

//         {/* Basic Info */}
//         <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
//           <h2 className="col-span-2 font-semibold text-lg">Basic Info</h2>
//           <input name="name" value={form.name} onChange={handleChange} placeholder="Name" className="input" />
//           <input name="email" value={form.email} onChange={handleChange} placeholder="Email" className="input" />
//           <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange} placeholder="Phone Number" className="input" />
//           <select name="language" value={form.language} onChange={handleChange} className="input">
//             <option value="en">English</option>
//             <option value="hi">Hindi</option>
//             <option value="es">Spanish</option>
//           </select>
//         </div>

//         {/* Physical Info */}
//         <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
//           <h2 className="col-span-2 font-semibold text-lg">Physical Details</h2>
//           <input name="age" value={form.age} onChange={handleChange} placeholder="Age" className="input" />
//           <select name="gender" value={form.gender} onChange={handleChange} className="input">
//             <option value="">Select Gender</option>
//             <option value="male">Male</option>
//             <option value="female">Female</option>
//             <option value="other">Other</option>
//           </select>
//           <input name="height_cm" value={form.height_cm} onChange={handleChange} placeholder="Height (cm)" className="input" />
//           <input name="weight_kg" value={form.weight_kg} onChange={handleChange} placeholder="Weight (kg)" className="input" />
//         </div>

//         {/* Preferences */}
//         <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
//           <h2 className="col-span-2 font-semibold text-lg">Preferences</h2>
//           <SelectableField
//             isMulti
//             options={dietaryOptions}
//             value={getSelectedOptions(dietaryOptions, form.dietaryPreferences)}
//             onChange={s => handleSelectChange('dietaryPreferences', s)}
//             placeholder="Dietary Preferences"
//           />
//           <SelectableField
//             isMulti
//             options={healthGoalOptions}
//             value={getSelectedOptions(healthGoalOptions, form.healthGoals)}
//             onChange={s => handleSelectChange('healthGoals', s)}
//             placeholder="Health Goals"
//           />
//           <SelectableField
//             isMulti
//             options={allergyOptions}
//             value={getSelectedOptions(allergyOptions, form.allergies)}
//             onChange={s => handleSelectChange('allergies', s)}
//             placeholder="Allergies"
//           />
//           <SelectableField
//             isMulti
//             options={mealPreferenceOptions}
//             value={getSelectedOptions(mealPreferenceOptions, form.mealPreferences)}
//             onChange={s => handleSelectChange('mealPreferences', s)}
//             placeholder="Meal Preferences"
//           />
//           <input name="dailyCalorieGoal" value={form.dailyCalorieGoal} onChange={handleChange} placeholder="Daily Calorie Goal" className="input" />
//         </div>

//         {/* Goals */}
//         <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
//           <h2 className="col-span-2 font-semibold text-lg">Goals</h2>
//           <SelectableField
//             options={mainGoalOptions}
//             value={getSelectedOption(mainGoalOptions, form.mainGoal)}
//             onChange={s => handleSingleSelect('mainGoal', s)}
//             placeholder="Main Goal"
//           />
//           <input name="weightLossGoal" value={form.weightLossGoal} onChange={handleChange} placeholder="Weight Loss Goal (kg)" className="input" />
//           <SelectableField
//             options={timeframeOptions}
//             value={getSelectedOption(timeframeOptions, form.weightLossTimeframe)}
//             onChange={s => handleSingleSelect('weightLossTimeframe', s)}
//             placeholder="Weight Loss Timeframe"
//           />
//           <SelectableField
//             options={mealsPerDayOptions}
//             value={getSelectedOption(mealsPerDayOptions, form.mealsPerDay)}
//             onChange={s => handleSingleSelect('mealsPerDay', s)}
//             placeholder="Meals Per Day"
//           />
//         </div>

//         {/* Plans */}
//         <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
//           <h2 className="col-span-2 font-semibold text-lg">Subscription</h2>
//           <SelectableField
//             options={plansOptions}
//             value={getSelectedPlanOption()}
//             onChange={handlePlanSelect}
//             placeholder="Select Plan"
//           />
//         </div>

//         {/* Timezone */}
//         <div className="border border-gray-400 p-4 rounded-lg">
//           <h2 className="font-semibold text-lg mb-2">Timezone</h2>
//           <SelectableField
//             options={timezoneOptions}
//             value={getSelectedOption(timezoneOptions, form.timezone)}
//             onChange={s => handleTimezoneSelect('timezone', s)}
//             placeholder="Select Timezone"
//           />
//         </div>

//         {/* Reminder Preferences */}
//         <div className="border border-gray-400 p-4 rounded-lg space-y-4">
//           <h2 className="font-semibold text-lg">Reminder Preferences</h2>
//           {['morning', 'midday', 'evening'].map(time => (
//             <div key={time} className="flex items-center gap-4">
//               <label className="capitalize w-20">{time}:</label>
//               <input
//                 type="checkbox"
//                 checked={form.reminderPreferences[time].enabled}
//                 onChange={() => handleReminderToggle(time)}
//               />
//               <input
//                 type="time"
//                 value={form.reminderPreferences[time].time}
//                 onChange={e => handleReminderTime(time, 'time', e.target.value)}
//                 className="input w-40"
//               />
//             </div>
//           ))}
//           <div className="flex items-center gap-4">
//             <label className="capitalize w-20">weekly:</label>
//             <input
//               type="checkbox"
//               checked={form.reminderPreferences.weekly.enabled}
//               onChange={() => handleReminderToggle('weekly')}
//             />
//             <input
//               type="text"
//               value={form.reminderPreferences.weekly.day}
//               onChange={e => handleReminderTime('weekly', 'day', e.target.value)}
//               className="input w-24"
//               placeholder="Day"
//             />
//             <input
//               type="time"
//               value={form.reminderPreferences.weekly.time}
//               onChange={e => handleReminderTime('weekly', 'time', e.target.value)}
//               className="input w-32"
//             />
//           </div>
//         </div>

//         <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded">
//           Add User
//         </button>
//       </form>
//     </div>
//   );
// };

// export default AddUserForm;
import React, { useState, useEffect } from "react";
import SelectableField from "../../components/react-select/selectableFields";
import {
  dietaryOptions,
  healthGoalOptions,
  allergyOptions,
  mealPreferenceOptions,
  mainGoalOptions,
  timeframeOptions,
  mealsPerDayOptions,
} from "../../constants/userOptions";
import { rawTimezones, timezoneOptions } from "../../constants/timezoneOptions";
import { ApiHandler } from "../../lib/ApiHandler";
import { useNavigate } from "react-router-dom";
import { paths } from "../../config/paths";
import { toast } from "react-toastify";

type Option = { label: string; value: string };

// New options for the additional fields
const activityLevelOptions: Option[] = [
  { label: "Sedentary", value: "sedentary" },
  { label: "Moderate", value: "moderate" },
  { label: "Active", value: "active" },
  { label: "Super Active", value: "super_active" },
];

const workoutFrequencyOptions: Option[] = [
  { label: "0 days", value: "0" },
  { label: "1 day", value: "1" },
  { label: "2 days", value: "2" },
  { label: "3 days", value: "3" },
  { label: "4 days", value: "4" },
  { label: "5 days", value: "5" },
  { label: "6 days", value: "6" },
  { label: "7 or more days", value: "7_or_more" },
];

const cookingForOptions: Option[] = [
  { label: "Just Me", value: "just_me" },
  { label: "Family", value: "family" },
  { label: "Partner", value: "partner" },
];

const healthConditionsOptions: Option[] = [
  { label: "None", value: "none" },
  { label: "Breastfeeding", value: "breastfeeding" },
  { label: "Pregnant", value: "pregnant" },
];

const defaultReminderPreferences = {
  morning: { enabled: true, time: "07:30" },
  midday: { enabled: true, time: "11:00" },
  evening: { enabled: true, time: "18:30" },
  weekly: { enabled: true, day: "Sunday", time: "10:00" },
};

const AddUserForm: React.FC = () => {
  const [form, setForm] = useState<any>({
    name: "",
    email: "",
    phoneNumber: "",
    language: "en",
    age: "",
    gender: "",
    birthday: "", // New field
    height_cm: "",
    weight_kg: "",
    dietaryPreferences: [],
    healthGoals: [],
    allergies: [],
    mealPreferences: [],
    dailyCalorieGoal: "",
    mainGoal: "",
    weightLossGoal: "",
    weightLossTimeframe: "",
    mealsPerDay: "",
    activityLevel: "sedentary", // New field with default
    weeklyWorkoutFrequency: "0", // New field with default
    restaurantMealsPerWeek: 0, // New field with default
    cookingFor: "just_me", // New field with default
    healthConditions: "none", // New field with default
    timezone: null,
    reminderPreferences: { ...defaultReminderPreferences },
    planId: "",
  });

  const [plansOptions, setPlansOptions] = useState<Option[]>([]);
  const Navigate = useNavigate();

  // Fetch plans from API
  useEffect(() => {
    const fetchPlans = async () => {
      try {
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
      }
    };
    fetchPlans();
  }, []);

  const handleTimezoneSelect = (name: string, selected: Option | null) => {
    if (selected) {
      const tz = rawTimezones.find((tz) => tz.name === selected.value);
      if (tz) {
        setForm({
          ...form,
          [name]: {
            name: tz.name,
            offset: tz.offset,
            dstOffset: tz.dstOffset,
            lastUpdated: new Date().toISOString(),
          },
        });
      } else {
        setForm({ ...form, [name]: null });
      }
    } else {
      setForm({ ...form, [name]: null });
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    // Handle number field for restaurantMealsPerWeek
    if (name === "restaurantMealsPerWeek") {
      setForm({ ...form, [name]: parseInt(value) || 0 });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const getSelectedOptions = (optionList: Option[], selected: string[]) =>
    optionList.filter((opt) => selected.includes(opt.value));

  const getSelectedOption = (optionList: Option[], selected: any) => {
    if (!selected) return null;
    if (typeof selected === "string") {
      return optionList.find((opt) => opt.value === selected) || null;
    }
    if (typeof selected === "object" && selected.name) {
      return optionList.find((opt) => opt.value === selected.name) || null;
    }
    return null;
  };

  const handleSelectChange = (field: string, selected: Option[] | null) => {
    setForm({ ...form, [field]: selected ? selected.map((s) => s.value) : [] });
  };

  const handleSingleSelect = (field: string, selected: Option | null) => {
    setForm({ ...form, [field]: selected?.value || "" });
  };

  const handlePlanSelect = (selected: Option | null) => {
    setForm({ ...form, planId: selected?.value || "" });
  };

  const getSelectedPlanOption = () => {
    if (!form.planId) return null;
    return plansOptions.find((opt) => opt.value === form.planId) || null;
  };

  const handleReminderToggle = (type: string) => {
    setForm({
      ...form,
      reminderPreferences: {
        ...form.reminderPreferences,
        [type]: {
          ...form.reminderPreferences[type],
          enabled: !form.reminderPreferences[type].enabled,
        },
      },
    });
  };

  const handleReminderTime = (type: string, key: string, value: string) => {
    setForm({
      ...form,
      reminderPreferences: {
        ...form.reminderPreferences,
        [type]: {
          ...form.reminderPreferences[type],
          [key]: value,
        },
      },
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await ApiHandler({
        method: "POST",
        url: "/admin/users/store",
        data: form,
      });

      toast.success("User added successfully");
      Navigate(paths.app.users.getHref());
    } catch (err) {
      console.error(err);
      toast.error("Failed to add user");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-4 bg-white rounded shadow">
      <div>
        <h2>Add User</h2>
        <span
          onClick={() => Navigate(paths.app.users.getHref())}
          className="text-gray-600 hover:text-gray-800 flex justify-start cursor-pointer"
          title="Back"
        >
          <i className="fas fa-arrow-left mr-2 cursor-pointer" />
          Back
        </span>
      </div>
      <form
        onSubmit={handleSubmit}
        className="max-w-6xl mx-auto p-6 space-y-8 bg-white rounded shadow"
      >
        {/* Basic Info */}
        <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
          <h2 className="col-span-2 font-semibold text-lg">Basic Info</h2>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Name"
            className="input"
          />
          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email"
            className="input"
          />
          <input
            name="phoneNumber"
            value={form.phoneNumber}
            onChange={handleChange}
            placeholder="Phone Number"
            className="input"
          />
          <select
            name="language"
            value={form.language}
            onChange={handleChange}
            className="input"
          >
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="es">Spanish</option>
          </select>
        </div>

        {/* Physical Info */}
        <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
          <h2 className="col-span-2 font-semibold text-lg">Physical Details</h2>
          <input
            name="age"
            value={form.age}
            onChange={handleChange}
            placeholder="Age"
            className="input"
          />
          <input
            name="birthday"
            type="date"
            value={form.birthday}
            onChange={handleChange}
            placeholder="Birthday"
            className="input"
          />
          <select
            name="gender"
            value={form.gender}
            onChange={handleChange}
            className="input"
          >
            <option value="">Select Gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
          <input
            name="height_cm"
            value={form.height_cm}
            onChange={handleChange}
            placeholder="Height (cm)"
            className="input"
          />
          <input
            name="weight_kg"
            value={form.weight_kg}
            onChange={handleChange}
            placeholder="Weight (kg)"
            className="input"
          />
        </div>

        {/* Activity & Lifestyle */}
        <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
          <h2 className="col-span-2 font-semibold text-lg">
            Activity & Lifestyle
          </h2>

          <div className="flex flex-col">
            <label className="font-medium text-sm mb-1 text-left">
              Activity Level
            </label>
            <SelectableField
              options={activityLevelOptions}
              value={getSelectedOption(
                activityLevelOptions,
                form.activityLevel
              )}
              onChange={(s) => handleSingleSelect("activityLevel", s)}
              placeholder="Activity Level"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-medium text-sm mb-1  text-left">
              Weekly Workout Frequency
            </label>
            <SelectableField
              options={workoutFrequencyOptions}
              value={getSelectedOption(
                workoutFrequencyOptions,
                form.weeklyWorkoutFrequency
              )}
              onChange={(s) => handleSingleSelect("weeklyWorkoutFrequency", s)}
              placeholder="Weekly Workout Frequency"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-medium text-sm mb-1  text-left">
              Restaurant Meals Per Week
            </label>
            <input
              name="restaurantMealsPerWeek"
              type="number"
              min="0"
              value={form.restaurantMealsPerWeek}
              onChange={handleChange}
              placeholder="Restaurant Meals Per Week"
              className="input"
            />
          </div>

          <div className="flex flex-col">
            <label className="font-medium text-sm mb-1  text-left">
              Cooking For
            </label>
            <SelectableField
              options={cookingForOptions}
              value={getSelectedOption(cookingForOptions, form.cookingFor)}
              onChange={(s) => handleSingleSelect("cookingFor", s)}
              placeholder="Cooking For"
            />
          </div>
        </div>

        {/* Health Conditions */}
        <div className="border border-gray-400 p-4 rounded-lg">
          <h2 className="font-semibold text-lg mb-2">Health Conditions</h2>
          <SelectableField
            options={healthConditionsOptions}
            value={getSelectedOption(
              healthConditionsOptions,
              form.healthConditions
            )}
            onChange={(s) => handleSingleSelect("healthConditions", s)}
            placeholder="Health Conditions"
          />
        </div>

        {/* Preferences */}
        <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
          <h2 className="col-span-2 font-semibold text-lg">Preferences</h2>
          <SelectableField
            isMulti
            options={dietaryOptions}
            value={getSelectedOptions(dietaryOptions, form.dietaryPreferences)}
            onChange={(s) => handleSelectChange("dietaryPreferences", s)}
            placeholder="Dietary Preferences"
          />
          <SelectableField
            isMulti
            options={healthGoalOptions}
            value={getSelectedOptions(healthGoalOptions, form.healthGoals)}
            onChange={(s) => handleSelectChange("healthGoals", s)}
            placeholder="Health Goals"
          />
          <SelectableField
            isMulti
            options={allergyOptions}
            value={getSelectedOptions(allergyOptions, form.allergies)}
            onChange={(s) => handleSelectChange("allergies", s)}
            placeholder="Allergies"
          />
          <SelectableField
            isMulti
            options={mealPreferenceOptions}
            value={getSelectedOptions(
              mealPreferenceOptions,
              form.mealPreferences
            )}
            onChange={(s) => handleSelectChange("mealPreferences", s)}
            placeholder="Meal Preferences"
          />
          <input
            name="dailyCalorieGoal"
            value={form.dailyCalorieGoal}
            onChange={handleChange}
            placeholder="Daily Calorie Goal"
            className="input"
          />
        </div>

        {/* Goals */}
        <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
          <h2 className="col-span-2 font-semibold text-lg">Goals</h2>
          <SelectableField
            options={mainGoalOptions}
            value={getSelectedOption(mainGoalOptions, form.mainGoal)}
            onChange={(s) => handleSingleSelect("mainGoal", s)}
            placeholder="Main Goal"
          />
          <input
            name="weightLossGoal"
            value={form.weightLossGoal}
            onChange={handleChange}
            placeholder="Weight Loss Goal (kg)"
            className="input"
          />
          <SelectableField
            options={timeframeOptions}
            value={getSelectedOption(
              timeframeOptions,
              form.weightLossTimeframe
            )}
            onChange={(s) => handleSingleSelect("weightLossTimeframe", s)}
            placeholder="Weight Loss Timeframe"
          />
          <SelectableField
            options={mealsPerDayOptions}
            value={getSelectedOption(mealsPerDayOptions, form.mealsPerDay)}
            onChange={(s) => handleSingleSelect("mealsPerDay", s)}
            placeholder="Meals Per Day"
          />
        </div>

        {/* Plans */}
        <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
          <h2 className="col-span-2 font-semibold text-lg">Subscription</h2>
          <SelectableField
            options={plansOptions}
            value={getSelectedPlanOption()}
            onChange={handlePlanSelect}
            placeholder="Select Plan"
          />
        </div>

        {/* Timezone */}
        <div className="border border-gray-400 p-4 rounded-lg">
          <h2 className="font-semibold text-lg mb-2">Timezone</h2>
          <SelectableField
            options={timezoneOptions}
            value={getSelectedOption(timezoneOptions, form.timezone)}
            onChange={(s) => handleTimezoneSelect("timezone", s)}
            placeholder="Select Timezone"
          />
        </div>

        {/* Reminder Preferences */}
        <div className="border border-gray-400 p-4 rounded-lg space-y-4">
          <h2 className="font-semibold text-lg">Reminder Preferences</h2>
          {["morning", "midday", "evening"].map((time) => (
            <div key={time} className="flex items-center gap-4">
              <label className="capitalize w-20">{time}:</label>
              <input
                type="checkbox"
                checked={form.reminderPreferences[time].enabled}
                onChange={() => handleReminderToggle(time)}
              />
              <input
                type="time"
                value={form.reminderPreferences[time].time}
                onChange={(e) =>
                  handleReminderTime(time, "time", e.target.value)
                }
                className="input w-40"
              />
            </div>
          ))}
          <div className="flex items-center gap-4">
            <label className="capitalize w-20">weekly:</label>
            <input
              type="checkbox"
              checked={form.reminderPreferences.weekly.enabled}
              onChange={() => handleReminderToggle("weekly")}
            />
            <input
              type="text"
              value={form.reminderPreferences.weekly.day}
              onChange={(e) =>
                handleReminderTime("weekly", "day", e.target.value)
              }
              className="input w-24"
              placeholder="Day"
            />
            <input
              type="time"
              value={form.reminderPreferences.weekly.time}
              onChange={(e) =>
                handleReminderTime("weekly", "time", e.target.value)
              }
              className="input w-32"
            />
          </div>
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-6 py-2 rounded"
        >
          Add User
        </button>
      </form>
    </div>
  );
};

export default AddUserForm;
