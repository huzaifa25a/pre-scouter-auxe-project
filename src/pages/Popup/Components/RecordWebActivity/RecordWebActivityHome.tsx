import React from 'react';
import ErrorScreen from '../Common/ErrorScreen';
import { RecordingType, useNotebookContext } from '../Utils/ContextStore';
const RecordWebActivityHome = () => {
  const { setErrorScreen, setIsRecording, errorScreen } = useNotebookContext();
  const handleStartRecordingClick = async () => {
    await chrome.storage.local.set({ ProgressBar: 0 });
    setErrorScreen(false);
    await chrome.storage.local.set({ WebActivityScrappedData: [] });
    setIsRecording(RecordingType.recording);
    await chrome.storage.local.set({ isRecording: RecordingType.recording });
    console.log('Start recording button clicked');
    await chrome.runtime.sendMessage({
      command: 'StartWebRecordingScrap',
    });
    await chrome.storage.local.set({ cancelClicked: false });
    await chrome.runtime.sendMessage({ command: 'setRecordingIcon' });
    console.log('request send to background');
  };
  return (
    <>
      {errorScreen && <ErrorScreen />}
      <div className="w-[416px] h-[104px] bg-white mt-2 rounded-lg px-4 pt-2 pb-4">
        <p className="font-normal text-base">
          Record your web activity to capture links:
        </p>
        <div>
          <div className="flex justify-end py-2 mt-2">
            <button
              onClick={() => {
                window.close();
              }}
              className="w-[91px] h-[40px] rounded-[33px] text-sm ml-[78px] font-medium gap-[10px] py-0 px-2 text-[#1457D9] hover:border-black mr-4"
            >
              Cancel
            </button>
            <button
              onClick={handleStartRecordingClick}
              className="h-[40px] w-[157px] rounded-[33px] border-[1px] bg-[#1457D9] text-sm leading-[21px] font-medium py-0 text-[#FFFFFF] transition-all delay-200 flex justify-center items-center"
            >
              {/* <img
              className="w-[18px] h-[18px] mr-2"
              src={StartStopIcon}
              alt="start Recording Icon"
            /> */}
              <svg
                className="w-[18px] h-[18px] mr-2"
                width="18"
                height="18"
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M9 11.25C9.59674 11.25 10.169 11.0129 10.591 10.591C11.0129 10.169 11.25 9.59674 11.25 9C11.25 8.40326 11.0129 7.83097 10.591 7.40901C10.169 6.98705 9.59674 6.75 9 6.75C8.40326 6.75 7.83097 6.98705 7.40901 7.40901C6.98705 7.83097 6.75 8.40326 6.75 9C6.75 9.59674 6.98705 10.169 7.40901 10.591C7.83097 11.0129 8.40326 11.25 9 11.25Z"
                  fill="white"
                />
                <path
                  fill-rule="evenodd"
                  clip-rule="evenodd"
                  d="M16.5 9C16.5 13.1423 13.1423 16.5 9 16.5C4.85775 16.5 1.5 13.1423 1.5 9C1.5 4.85775 4.85775 1.5 9 1.5C13.1423 1.5 16.5 4.85775 16.5 9ZM15 9C15 10.5913 14.3679 12.1174 13.2426 13.2426C12.1174 14.3679 10.5913 15 9 15C7.4087 15 5.88258 14.3679 4.75736 13.2426C3.63214 12.1174 3 10.5913 3 9C3 7.4087 3.63214 5.88258 4.75736 4.75736C5.88258 3.63214 7.4087 3 9 3C10.5913 3 12.1174 3.63214 13.2426 4.75736C14.3679 5.88258 15 7.4087 15 9Z"
                  fill="white"
                />
              </svg>
              Start recording
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default RecordWebActivityHome;
