import React from 'react';
import { useNotebookContext } from '../Utils/ContextStore';

const errorIcon = chrome.runtime.getURL('img/error-icon.svg');
const errorCross = chrome.runtime.getURL('img/errorCross-icon.svg');
const ErrorScreen: React.FC = () => {
  const { errorScreen, setErrorScreen } = useNotebookContext();

  // Don't display anything if there's no error
  if (!errorScreen) return null;

  return (
    <div className="flex justify-center h-20 w-full mt-2">
      <div className="flex w-full bg-[#FFF5F5] border border-[#D81D24]  rounded-lg px-4">
        {/* Text content */}
        <div className="flex w-full justify-center items-center">
          <p className="w-full text-sm font-normal">{errorScreen}</p>
        </div>

        <div className="flex w-1/4 justify-end items-center">
          {/* Error Icon */}
          <div className="mr-2">
            <img src={errorIcon} alt="error-icon" />
          </div>

          {/* Close Icon */}
          <button
            onClick={() => {
              setErrorScreen(false);
            }} // Add the onClick handler here
          >
            <img src={errorCross} alt="close-icon" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ErrorScreen;
