
import React, { useState } from 'react';
import SelectableField from '../../components/react-select/selectableFields';
import {
  dietaryOptions,
  healthGoalOptions,
  allergyOptions,
  mealPreferenceOptions,
  mainGoalOptions,
  timeframeOptions,
  mealsPerDayOptions
} from '../../constants/userOptions';
import { timezoneOptions } from '../../constants/timezoneOptions';
import { ApiHandler } from '../../lib/ApiHandler'; // Adjust path as needed
import {  useNavigate } from 'react-router-dom';
import { paths } from '../../config/paths';

type Option = { label: string, value: string };

const defaultReminderPreferences = {
  morning: { enabled: true, time: '07:30' },
  midday: { enabled: true, time: '11:00' },
  evening: { enabled: true, time: '18:30' },
  weekly: { enabled: true, day: 'Sunday', time: '10:00' },
};

const AddUserForm: React.FC = () => {
  const [form, setForm] = useState<any>({
    name: '',
    email: '',
    phoneNumber: '',
    language: 'en',
    age: '',
    gender: '',
    height_cm: '',
    weight_kg: '',
    dietaryPreferences: [],
    healthGoals: [],
    allergies: [],
    mealPreferences: [],
    dailyCalorieGoal: '',
    mainGoal: '',
    weightLossGoal: '',
    weightLossTimeframe: '',
    mealsPerDay: '',
    timezone: '',
    reminderPreferences: { ...defaultReminderPreferences },
  });
   const Navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  // For multi selects: map back state to options for value prop
  const getSelectedOptions = (optionList: Option[], selected: string[]) =>
    optionList.filter(opt => selected.includes(opt.value));
  // For single selects
  const getSelectedOption = (optionList: Option[], selected: string) =>
    optionList.find(opt => opt.value === selected) || null;

  const handleSelectChange = (field: string, selected: Option[] | null) => {
    setForm({ ...form, [field]: selected ? selected.map(s => s.value) : [] });
  };

  const handleSingleSelect = (field: string, selected: Option | null) => {
    setForm({ ...form, [field]: selected?.value || '' });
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
        method: 'POST',
        url: '/admin/users/store',
        data: form,
      });
      alert('User added successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to add user');
    }
  };

  return (
      <div className="max-w-6xl mx-auto p-6 space-y-4 bg-white rounded shadow">

      {/* 🔙 Back Button */}
      <span
        onClick={() => Navigate(paths.app.users.getHref())}
        className="text-sm text-blue-600 cursor-pointer mb-2 flex items-center"
      >
        <i className="fas fa-arrow-left mr-2" /> Back to Users
      </span>
    <form onSubmit={handleSubmit} className="max-w-6xl mx-auto p-6 space-y-8 bg-white rounded shadow">
      {/* Basic Info */}
      <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
        <h2 className="col-span-2 font-semibold text-lg">Basic Info</h2>
        <input name="name" value={form.name} onChange={handleChange} placeholder="Name" className="input" />
        <input name="email" value={form.email} onChange={handleChange} placeholder="Email" className="input" />
        <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange} placeholder="Phone Number" className="input" />
        <select name="language" value={form.language} onChange={handleChange} className="input">
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="es">Spanish</option>
        </select>
      </div>

      {/* Physical Info */}
      <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
        <h2 className="col-span-2 font-semibold text-lg">Physical Details</h2>
        <input name="age" value={form.age} onChange={handleChange} placeholder="Age" className="input" />
        <select name="gender" value={form.gender} onChange={handleChange} className="input">
          <option value="">Select Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
        <input name="height_cm" value={form.height_cm} onChange={handleChange} placeholder="Height (cm)" className="input" />
        <input name="weight_kg" value={form.weight_kg} onChange={handleChange} placeholder="Weight (kg)" className="input" />
      </div>

      {/* Preferences */}
      <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
        <h2 className="col-span-2 font-semibold text-lg">Preferences</h2>
        <SelectableField
          isMulti
          options={dietaryOptions}
          value={getSelectedOptions(dietaryOptions, form.dietaryPreferences)}
          onChange={s => handleSelectChange('dietaryPreferences', s)}
          placeholder="Dietary Preferences"
        />
        <SelectableField
          isMulti
          options={healthGoalOptions}
          value={getSelectedOptions(healthGoalOptions, form.healthGoals)}
          onChange={s => handleSelectChange('healthGoals', s)}
          placeholder="Health Goals"
        />
        <SelectableField
          isMulti
          options={allergyOptions}
          value={getSelectedOptions(allergyOptions, form.allergies)}
          onChange={s => handleSelectChange('allergies', s)}
          placeholder="Allergies"
        />
        <SelectableField
          isMulti
          options={mealPreferenceOptions}
          value={getSelectedOptions(mealPreferenceOptions, form.mealPreferences)}
          onChange={s => handleSelectChange('mealPreferences', s)}
          placeholder="Meal Preferences"
        />
        <input name="dailyCalorieGoal" value={form.dailyCalorieGoal} onChange={handleChange} placeholder="Daily Calorie Goal" className="input" />
      </div>

      {/* Goals */}
      <div className="grid md:grid-cols-2 gap-4 border border-gray-400 p-4 rounded-lg">
        <h2 className="col-span-2 font-semibold text-lg">Goals</h2>
        <SelectableField
          options={mainGoalOptions}
          value={getSelectedOption(mainGoalOptions, form.mainGoal)}
          onChange={s => handleSingleSelect('mainGoal', s)}
          placeholder="Main Goal"
        />
        <input name="weightLossGoal" value={form.weightLossGoal} onChange={handleChange} placeholder="Weight Loss Goal (kg)" className="input" />
        <SelectableField
          options={timeframeOptions}
          value={getSelectedOption(timeframeOptions, form.weightLossTimeframe)}
          onChange={s => handleSingleSelect('weightLossTimeframe', s)}
          placeholder="Weight Loss Timeframe"
        />
        <SelectableField
          options={mealsPerDayOptions}
          value={getSelectedOption(mealsPerDayOptions, form.mealsPerDay)}
          onChange={s => handleSingleSelect('mealsPerDay', s)}
          placeholder="Meals Per Day"
        />
      </div>

      {/* Timezone */}
      <div className="border border-gray-400 p-4 rounded-lg">
        <h2 className="font-semibold text-lg mb-2">Timezone</h2>
        <SelectableField
          options={timezoneOptions}
          value={getSelectedOption(timezoneOptions, form.timezone)}
          onChange={s => handleSingleSelect('timezone', s)}
          placeholder="Select Timezone"
        />
      </div>

      {/* Reminder Preferences */}
      <div className="border border-gray-400 p-4 rounded-lg space-y-4">
        <h2 className="font-semibold text-lg">Reminder Preferences</h2>
        {['morning', 'midday', 'evening'].map(time => (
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
              onChange={e => handleReminderTime(time, 'time', e.target.value)}
              className="input w-40"
              placeholder="Time"
            />
          </div>
        ))}
        <div className="flex items-center gap-4">
          <label className="capitalize w-20">weekly:</label>
          <input
            type="checkbox"
            checked={form.reminderPreferences.weekly.enabled}
            onChange={() => handleReminderToggle('weekly')}
          />
          <input
            type="text"
            value={form.reminderPreferences.weekly.day}
            onChange={e => handleReminderTime('weekly', 'day', e.target.value)}
            className="input w-24"
            placeholder="Day (e.g., Sunday)"
          />
          <input
            type="time"
            value={form.reminderPreferences.weekly.time}
            onChange={e => handleReminderTime('weekly', 'time', e.target.value)}
            className="input w-32"
            placeholder="Time"
          />
        </div>
      </div>

      <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded">
        Add User
      </button>
    </form>
    </div>
  );
};

export default AddUserForm;
