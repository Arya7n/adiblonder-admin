// src/components/SelectableField.tsx
import React from 'react';
import Select from 'react-select';

interface Option {
  label: string;
  value: string;
}

interface Props {
  isMulti?: boolean;
  options: Option[];
  value: Option | Option[] | null;
  onChange: (selected: any) => void;
  placeholder?: string;
}

const SelectableField: React.FC<Props> = ({
  isMulti = false,
  options,
  value,
  onChange,
  placeholder
}) => (
  <Select
    isMulti={isMulti}
    options={options}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    isClearable
    className="react-select"
    classNamePrefix="select"
  />
);

export default SelectableField;
