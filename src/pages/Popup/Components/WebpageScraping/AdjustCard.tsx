import React, { useEffect } from 'react';
import adjustCard from '../../../../assets/img/adjustCard-icon.svg';
import { useNotebookContext } from '../Utils/ContextStore';
export default function AdjustCard() {
  const { saveClicked, captureLinked, setCaptureLinked, setProgressBar } =
    useNotebookContext();

  useEffect(() => {
    const getLocalStates = async () => {
      const saveButtonState = await chrome.storage.local.get('saveButtonState');
      const captureLinked = await chrome.storage.local.get('captureLinked');

      if (saveButtonState.saveButtonState === 'Saving') {
        setCaptureLinked(
          !captureLinked.captureLinked ? false : captureLinked.captureLinked
        );
      } else {
        setCaptureLinked(false);
        await chrome.storage.local.set({ captureLinked: false });
      }
    };
    getLocalStates();
  }, []);

  const handleChange = async () => {
    setCaptureLinked(!captureLinked);
    await chrome.storage.local.set({ captureLinked: !captureLinked });

    console.log('Toggle value:', !captureLinked);
  };
  return (
    <div className="grid grid-cols-12 bg-white px-4 py-2 rounded-lg my-4">
      <div className="col-span-1 flex justify-start items-center">
        <img className="w-6 h-6" src={adjustCard} alt="" />
      </div>
      <div className="col-span-9 pl-1">
        <p className="font-normal text-base text-[#323843]">
          Also Capture Linked Content
        </p>
        <p className="font-normal text-sm leading-[24px] text-[#485060]">
          Capture web pages linked from this page
        </p>
      </div>
      <div className="col-span-2 flex items-center justify-end">
        <div className="flex items-center">
          <label
            className={`relative inline-flex items-center ${
              saveClicked === 'Saving' ? 'cursor-default' : 'cursor-pointer'
            }`}
          >
            <label className="sr-only" htmlFor="captureLinkedCheckbox">
              Capture Linked
            </label>
            <input
              id="captureLinkedCheckbox"
              disabled={saveClicked === 'Saving'}
              type="checkbox"
              className="sr-only peer"
              checked={captureLinked}
              onChange={handleChange}
            />

            <div
              className={`w-10 h-6 border-[2px] rounded-[76.92px] flex justify-start items-center p-[3px] px-[3px]
                ${captureLinked && 'bg-[#1457D9] border-none'}
                ${!captureLinked && 'bg-[#DFE2E7] border-[#A0A8B8]'}
                `}
            >
              <div
                className={`w-[18.46px] h-[18.46px] rounded-full transition-transform absolute top-1/2 -left-[5px] -translate-y-1/2 p-[5px] cursor-pointer ${
                  captureLinked
                    ? 'translate-x-[24px] bg-white hover:shadow-[0px_0px_0px_7px_rgba(103,80,164,0.08)]'
                    : // : 'translate-x-[8px] bg-[#A0A8B8] hover:bg-[#323843] hover:!shadow-2xl shadow-yellow-500'
                      'translate-x-[8px] bg-[#A0A8B8] hover:bg-[#323843] hover:shadow-[0px_0px_0px_7px_rgba(29,27,32,0.08)]'
                }`}
              >
                {captureLinked ? (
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
      </div>
    </div>
  );
}
