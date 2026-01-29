import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import Input from '@mui/material/Input';
import MenuItem from '@mui/material/MenuItem';
import Select, { SelectChangeEvent } from '@mui/material/Select';
import { styled } from '@mui/system';
import React, { useEffect, useState } from 'react';
import { useNotebookContext } from '../Utils/ContextStore';

const CustomIconButton = styled(IconButton)({
  padding: 0,
  '&:hover': {
    backgroundColor: 'transparent',
  },
});

const DropdownContainer = styled('div')({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
});

const StyledFormControl = styled(FormControl)({
  minWidth: 120,
  display: 'block',
});

export default function GDropDownSelect() {
  const [value, setValue] = useState<number>(10); // Initialize with a default value
  const { saveClicked } = useNotebookContext();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const checkForLocalStates = async () => {
      const result = await chrome.storage.local.get('selectedValue');
      const selectedValue = result.selectedValue;
      console.log('select==>', selectedValue);
      if (selectedValue === undefined) {
        await chrome.storage.local.set({ selectedValue: 10 });
        setValue(10);
      } else {
        setValue(selectedValue as number);
      }
    };

    checkForLocalStates();
  }, []);

  useEffect(() => {
    if (value !== undefined) {
      const setForLocalStates = async () => {
        await chrome.storage.local.set({ selectedValue: value });
      };
      setForLocalStates();
    }
  }, [value]);

  const handleToggle = (event: React.MouseEvent<HTMLButtonElement>) => {
    setOpen((prev) => !prev);
  };

  const handleChange = async (event: SelectChangeEvent<number>) => {
    const selectedValue = event.target.value as number;
    setValue(selectedValue);
    setOpen(false);
    await chrome.storage.local.set({ selectedValue }); // Store the new value in local storage
  };

  return (
    <div className="flex items-center font-normal text-base text-[#323843]">
      <DropdownContainer>
        <StyledFormControl>
          <Select
            labelId="demo-simple-select-standard-label"
            id="demo-simple-select-standard"
            value={value}
            onChange={handleChange}
            open={open}
            onClose={() => setOpen(false)}
            onOpen={() => setOpen(true)}
            input={<Input disableUnderline />}
            IconComponent={() => null} // Remove default dropdown icon
            disabled={saveClicked === 'Saving'}
          >
            <MenuItem value={10}>&nbsp;top 10 results</MenuItem>
            <MenuItem value={20}>&nbsp;top 20 results</MenuItem>
            <MenuItem value={50}>&nbsp;top 50 results</MenuItem>
          </Select>
          <CustomIconButton
            disabled={saveClicked === 'Saving'}
            onClick={handleToggle}
            style={{ cursor: 'pointer' }}
          >
            <ArrowDropDownIcon />
          </CustomIconButton>
        </StyledFormControl>
      </DropdownContainer>
    </div>
  );
}
