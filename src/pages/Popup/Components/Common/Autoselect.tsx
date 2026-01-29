import { Button, MenuItem, Select } from '@mui/material';
import React, { useState } from 'react';

const AutoOpenSelect = () => {
  const [open, setOpen] = useState(false); // state to control the open state of the Select

  // Handle button click to open the select dropdown
  const handleButtonClick = () => {
    setOpen(true); // Open the Select dropdown
  };

  return (
    <div>
      <Button variant="contained" onClick={handleButtonClick}>
        Open Select Dropdown
      </Button>

      <Select
        open={open}  // Control the open state
        onClose={() => setOpen(false)}  // Close the dropdown when an item is selected or when it loses focus
        onOpen={() => setOpen(true)}   // Optional, can be used for debugging
        defaultValue=""
        displayEmpty
        renderValue={(value) => (value ? value : 'Select an option')}
      >
        <MenuItem value={1}>Option 1</MenuItem>
        <MenuItem value={2}>Option 2</MenuItem>
        <MenuItem value={3}>Option 3</MenuItem>
      </Select>
    </div>
  );
};

export default AutoOpenSelect;
