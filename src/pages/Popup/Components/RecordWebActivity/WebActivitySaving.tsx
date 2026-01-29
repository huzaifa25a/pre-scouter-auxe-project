import React, { useEffect, useState } from 'react';
import LinearDeterminate from '../Common/progressBar';
import { RecordingType, useNotebookContext } from '../Utils/ContextStore';
const WebActivitySaving = () => {
  const {
    selectedNotebooks,
    setIsRecording,
    setStopRecordingButtonClicked,
    setErrorScreen,
  } = useNotebookContext();
  const [notebook, setNotebook] = useState<{
    pageId: string;
    cardid: string | null;
    label: string;
  }>();
  const [webActivityScrappedDataLength, setWebActivityScrappedDataLength] =
    useState(0);
  useEffect(() => {
    const getLocalNotebooks = async () => {
      const data = await chrome.storage.local.get([
        `selectedNotebooks_Record web activity`,
      ]);
      const { WebActivityScrappedData } = await chrome.storage.local.get(
        'WebActivityScrappedData'
      );
      console.log('WebActivityScrappedData', WebActivityScrappedData);
      setWebActivityScrappedDataLength(WebActivityScrappedData.length);
      const { ProgressBar } = await chrome.storage.local.get('ProgressBar');
      if (ProgressBar === 100) {
        await chrome.storage.local.set({ isRecording: RecordingType.recorded });
        await chrome.runtime.sendMessage({ command: 'removeRecordingIcon' });
        setIsRecording(RecordingType.recorded);
        setTimeout(async () => {
          setStopRecordingButtonClicked(false);
          await chrome.storage.local.set({ stopRecordingButtonClicked: false });
        }, 1500);
      }
      setNotebook(data[`selectedNotebooks_Record web activity`][0]);
    };
    getLocalNotebooks();
  }, []);
  chrome.runtime.onMessage.addListener(
    async (message, sender, sendResponse) => {
      console.log('Message received:', message);
      if (message.command === 'saveRecordedWebActivityDone') {
        await chrome.storage.local.set({ ProgressBar: 100 });
        setIsRecording(RecordingType.recorded);
        await chrome.runtime.sendMessage({ command: 'removeRecordingIcon' });
        await chrome.storage.local.set({ isRecording: RecordingType.recorded });
        console.log('request send to background');
        setTimeout(async () => {
          setStopRecordingButtonClicked(false);
          await chrome.storage.local.set({ stopRecordingButtonClicked: false });
        }, 1000);
      } else if (message.command === 'saveRecordedWebActivityError') {
        // alert('Error in saving recorded data!');
        setErrorScreen('Error in saving recorded data!');
        await chrome.storage.local.set({ stopRecordingButtonClicked: false });
        setIsRecording(RecordingType.idle);
        await chrome.runtime.sendMessage({ command: 'removeRecordingIcon' });
        await chrome.storage.local.set({ isRecording: RecordingType.idle });
      } else if (message.command === 'noPagesRecorded') {
        // alert('Error in saving recorded data!');
        setErrorScreen('No Pages Recorded!');
        await chrome.storage.local.set({ stopRecordingButtonClicked: false });
        setIsRecording(RecordingType.idle);
        await chrome.runtime.sendMessage({ command: 'removeRecordingIcon' });
        await chrome.storage.local.set({ isRecording: RecordingType.idle });
      }
    }
  );

  return (
    <>
      <div className="text-sm font-normal leading-6 text-[#323843] pl-4 w-full mb-[6px]">
        <p>Saving recorded links:</p>
      </div>
      <div className="w-[416px] h-[86px] bg-white py-4 px-[18px] gap-4 rounded-lg flex flex-col justify-between relative">
        {selectedNotebooks.map((notebook) => (
          <p
            key={notebook.cardId}
            className="text-xs font-normal leading-[14px] ml-8 text-[#485060]"
          >
            {notebook.label} {notebook.cardName}
          </p>
        ))}
        <div className="flex gap-[10px] mb-2">
          {/* <img className="w-4 h-4 mt-[3px]" src={GreenTick} alt="greenTick" /> */}
          <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M10 13C10.7956 13 11.5587 12.6839 12.1213 12.1213C12.6839 11.5587 13 10.7956 13 10C13 9.20435 12.6839 8.44129 12.1213 7.87868C11.5587 7.31607 10.7956 7 10 7C9.20435 7 8.44129 7.31607 7.87868 7.87868C7.31607 8.44129 7 9.20435 7 10C7 10.7956 7.31607 11.5587 7.87868 12.1213C8.44129 12.6839 9.20435 13 10 13Z"
              fill="#1457D9"
            />
            <path
              fill-rule="evenodd"
              clip-rule="evenodd"
              d="M20 10C20 15.523 15.523 20 10 20C4.477 20 0 15.523 0 10C0 4.477 4.477 0 10 0C15.523 0 20 4.477 20 10ZM18 10C18 12.1217 17.1571 14.1566 15.6569 15.6569C14.1566 17.1571 12.1217 18 10 18C7.87827 18 5.84344 17.1571 4.34315 15.6569C2.84285 14.1566 2 12.1217 2 10C2 7.87827 2.84285 5.84344 4.34315 4.34315C5.84344 2.84285 7.87827 2 10 2C12.1217 2 14.1566 2.84285 15.6569 4.34315C17.1571 5.84344 18 7.87827 18 10Z"
              fill="#1457D9"
            />
          </svg>

          <span className="text-gray-500 ml-2 font-medium text-[16px] leading-[24px] tracking-[0.5px] font-Roboto text-left">
            {`${webActivityScrappedDataLength} recorded links`}
          </span>
          <span className="absolute top-[43px] right-[21px] cursor-pointer">
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M14 1.41L12.59 0L7 5.59L1.41 0L0 1.41L5.59 7L0 12.59L1.41 14L7 8.41L12.59 14L14 12.59L8.41 7L14 1.41Z"
                fill="#8D97AA"
              />
            </svg>
          </span>
        </div>
        <div className="absolute w-full bottom-0 left-0">
          <LinearDeterminate />
        </div>
      </div>
      <div className="text-sm font-normal leading-[16.41px] text-[#79849B] pl-4 mt-4 w-full">
        <p>Saving continues even while the extension is closed</p>
      </div>
    </>
  );
};

export default WebActivitySaving;
