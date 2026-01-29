import React, { useEffect, useState } from 'react';
import { RecordingType, useNotebookContext } from '../Utils/ContextStore';
function RecordWebActivitySavingTo() {
  const [notebook, setNotebook] = useState<{
    pageId: string;
    cardid: string | null;
    label: string;
  }>();
  const {
    selectedNotebooks,
    setIsRecording,
    isRecording,
    stopRecordingButtonClicked,
    setStopRecordingButtonClicked,
    setErrorScreen,
  } = useNotebookContext();
  console.log('selectedNotebooks', selectedNotebooks);
  const handleRecordedClick = async () => {
    const { WebActivityScrappedData } = await chrome.storage.local.get(
      'WebActivityScrappedData'
    );
    if (!WebActivityScrappedData || WebActivityScrappedData.length === 0) {
      await chrome.storage.local.set({ stopRecordingButtonClicked: false });
      setIsRecording(RecordingType.idle);
      await chrome.runtime.sendMessage({ command: 'removeRecordingIcon' });
      await chrome.storage.local.set({ isRecording: RecordingType.idle });
      setErrorScreen('No Pages Recorded!');
      // ===============================
    } else {
      setStopRecordingButtonClicked(true);
      chrome.storage.local.set({ stopRecordingButtonClicked: true });
      await chrome.runtime.sendMessage({ command: 'saveRecordedWebActivity' });
      await chrome.storage.local.set({
        isRecording: RecordingType.recordedSaving,
      });
      await chrome.storage.local.set({ stopRecordingButtonClicked: true });
      await chrome.storage.local.set({ recordWebActivityTimeOver: false });
    }
  };
  useEffect(() => {
    const getLocalStates = async () => {
      const { stopRecordingButtonClicked } = await chrome.storage.local.get(
        'stopRecordingButtonClicked'
      );
      const data = await chrome.storage.local.get([
        `selectedNotebooks_Record web activity`,
      ]);
      setNotebook(data[`selectedNotebooks_Record web activity`][0]);
      setStopRecordingButtonClicked(stopRecordingButtonClicked);
    };
    getLocalStates();
  }, []);

  return (
    <div className="w-[416px]">
      {/* <div>
        <div className="flex flex-col ml-4 mt-4 gap-[10px]">
          <div className="flex items-center gap-[10px]">
            <img src={InformationIcon} alt="Information Icon" />
            <p className="font-['Roboto'] font-normal text-base leading-6 tracking-[0.15px]">
              Saving to notebook:
            </p>
          </div>
          <div className="text-lg font-semibold">
            <span className="text-gray-900 font-medium text-[16px] leading-[24px] tracking-[0.5px] font-Roboto text-left">
              {notebook?.label || selectedNotebooks[0].label}
            </span>
          </div>
        </div>
      </div> */}

      <div className="flex justify-between mr-2  mt-8">
        {/* Centering the Cancel button */}
        <div className="flex-1 flex justify-center mb-2">
          <button
            // disabled={isRecording !== RecordingType.idle}
            onClick={async () => {
              // setCancelClicked(true);
              await chrome.storage.local.set({ cancelClicked: true });
              const allKeys = Object.keys(await chrome.storage.local.get());
              for (const key of allKeys) {
                if (
                  key !== 'isAuthenticated' &&
                  key !== 'accessToken' &&
                  key !== 'currentFeatur e' &&
                  key !== 'cancelClicked' &&
                  key !== 'googleSearchQuery' &&
                  key !== `selectedNotebooks_Capture web page` &&
                  key !== `selectedNotebooks_Record web activity` &&
                  key !== `selectedNotebooks_Capture Google search`
                ) {
                  await chrome.storage.local.remove(key);
                }
              }
              await chrome.storage.local.set({
                stopRecordingButtonClicked: false,
              });
              setIsRecording(RecordingType.idle);
              await chrome.runtime.sendMessage({
                command: 'removeRecordingIcon',
              });
              await chrome.storage.local.set({
                isRecording: RecordingType.idle,
              });
              window.close();
            }}
            className="w-[89px] h-[40px] rounded-[33px] text-sm ml-[78px] font-medium gap-[10px] py-0 px-2 text-[#1457D9] hover:border-black"
          >
            Cancel
          </button>
        </div>

        {/* Right-aligning the Save and stop recording button */}
        <div className="flex-1 flex justify-end">
          {stopRecordingButtonClicked ? (
            <button className="h-[40px] w-[130px] rounded-[33px] border-[1px] bg-[#D81D24] text-sm font-medium py-0 text-[#FFFFFF] transition-all delay-200 flex justify-center items-center">
              {/* <img className="w-9 h-9 mr-1" src={loading} alt="" /> */}
              <span className="">Saving</span>
            </button>
          ) : (
            <button
              onClick={handleRecordedClick}
              className="h-[40px] w-[200px] rounded-[33px] border-[1px] bg-[#1457D9] text-sm leading-[21px] font-medium py-0 text-[#FFFFFF] transition-all delay-200 flex justify-center items-center"
            >
              {/* <img
                className="w-[18px] h-[18px] mr-2"
                src={StartStopIcon}
                alt="start Recording Icon"
              /> */}
              Stop recording and save
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default RecordWebActivitySavingTo;
