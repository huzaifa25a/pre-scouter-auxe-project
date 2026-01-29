import React, { useEffect, useState } from 'react';
import MsOfficeIcon from '../../../../assets/img/MsOffice-icon.svg';
export default function MsTeamSearchCard() {
  // const { toggle, setToggle } = useNotebookContext();
  const [toggle, setToggle] = useState(false);
  // Log the updated value of toggle after the state changes
  useEffect(() => {
    const getLocalValues = async () => {
      console.log('console comes here');
      const { MsToggle } = await chrome.storage.local.get('MsToggle');
      console.log('localvalue', MsToggle);
      if (MsToggle) {
        setToggle(true);
      } else {
        setToggle(false);
      }
    };
    getLocalValues();
  }, []);

  // Log toggle whenever it updates
  useEffect(() => {
    console.log('Updated toggle value:', toggle);
  }, [toggle]);
  useEffect(() => {
    const initializeState = async () => {
      const { MsToggle, isVisible } = await chrome.storage.local.get([
        'MsToggle',
        'isVisible',
      ]);
      console.log('Initial state:', { MsToggle, isVisible });
      setToggle(!!MsToggle);
    };
    initializeState();
  }, []);

  const handleChange = async () => {
    console.log('toggle before change:', toggle);
    const newToggleValue = !toggle;
    setToggle(newToggleValue);

    await chrome.storage.local.set({
      MsToggle: newToggleValue,
      isVisible: newToggleValue,
    });
    const result = await chrome.storage.local.get('MsToggle');
    console.log('result', result);
    setToggle(newToggleValue);

    try {
      const tabs = await chrome.tabs.query({
        // active: true,
        // currentWindow: true,
        url: 'https://www.google.com/search*',
      });

      for (const tab of tabs) {
        if (tab.id) {
          try {
            await chrome.tabs.sendMessage(tab.id, {
              command: 'MsToggleOn',
              toggleState: newToggleValue,
              isVisible: newToggleValue,
            });
          } catch (error: any) {
            if (error.message?.includes('Receiving end does not exist')) {
              await chrome.tabs.reload(tab.id);
              // Wait for page to reload before sending message
              await new Promise((resolve) => setTimeout(resolve, 2500));
              await chrome.tabs.sendMessage(tab.id, {
                command: 'MsToggleOn',
                toggleState: newToggleValue,
                isVisible: newToggleValue,
              });
            }
          }
        }
      }
    } catch (error) {
      console.error('Toggle handling error:', error);
    }
  };

  return (
    <div className="bg-white w-full mt-4 px-4 rounded-lg h-[56px] pt-0 pr-[8px] pb-0 items-center flex justify-between">
      <div className="flex gap-3">
        <div>
          <img className="" src={MsOfficeIcon} alt="MS Office Icon" />
        </div>

        <div className="ml-[4px] font-Roboto font-normal">
          <p>Show MS Teams search results</p>
        </div>
      </div>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          className="sr-only peer"
          checked={toggle}
          onChange={handleChange}
        />
        <div
          className={`w-10 h-6 border-[2px] rounded-[76.92px] flex justify-start items-center p-[3px] px-[3px]
                ${toggle && 'bg-[#1457D9] border-none'}
                ${!toggle && 'bg-[#DFE2E7] border-[#A0A8B8]'}
                `}
        >
          <div
            className={`w-[18.46px] h-[18.46px] rounded-full transition-transform absolute top-1/2 -left-[5px] -translate-y-1/2 p-[5px] cursor-pointer ${
              toggle
                ? 'translate-x-[24px] bg-white hover:shadow-[0px_0px_0px_7px_rgba(103,80,164,0.08)]'
                : // : 'translate-x-[8px] bg-[#A0A8B8] hover:bg-[#323843] hover:!shadow-2xl shadow-yellow-500'
                  'translate-x-[8px] bg-[#A0A8B8] hover:bg-[#323843] hover:shadow-[0px_0px_0px_7px_rgba(29,27,32,0.08)]'
            }`}
          >
            {toggle ? (
              <svg
                width="10"
                height="7"
                viewBox="0 0 10 7"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M3.15371 5.44615L1.01525 3.30769L0.287048 4.03076L3.15371 6.89743L9.30756 0.743585L8.58448 0.0205078L3.15371 5.44615Z"
                  fill="#323843"
                />
              </svg>
            ) : (
              <svg
                width="8"
                height="8"
                viewBox="0 0 8 8"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M7.89708 1.44109L7.174 0.718018L4.30733 3.58468L1.44067 0.718018L0.71759 1.44109L3.58426 4.30776L0.71759 7.17443L1.44067 7.89751L4.30733 5.03084L7.174 7.89751L7.89708 7.17443L5.03041 4.30776L7.89708 1.44109Z"
                  fill="#DFE2E7"
                />
              </svg>
            )}
          </div>
        </div>
      </label>
    </div>
  );
}
