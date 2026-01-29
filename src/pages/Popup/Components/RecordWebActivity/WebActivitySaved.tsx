import React, { useEffect, useState } from 'react';
import { FRONTEND_HOST } from '../../../../../environment';
import GreenTick from '../../../../assets/img/greenTick.svg';
import { RecordingType, useNotebookContext } from '../Utils/ContextStore';

function WebActivitySaved() {
  const { selectedNotebooks } = useNotebookContext();
  const [notebook, setNotebook] = useState<{
    pageId: string;
    cardid: string | null;
    label: string;
  }>();
  useEffect(() => {
    const getLocalNotebooks = async () => {
      const data = await chrome.storage.local.get([
        `selectedNotebooks_Record web activity`,
      ]);
      setNotebook(data[`selectedNotebooks_Record web activity`][0]);
      await chrome.storage.local.set({ isRecording: RecordingType.idle });
    };
    getLocalNotebooks();
  }, []);

  return (
    <div className="w-[416px] h-[152px] bg-white p-4 gap-0 rounded-lg flex flex-col justify-between">
      <div className="flex gap-[10px]">
        <img className="w-4 h-4 mt-[3px]" src={GreenTick} alt="greenTick" />
        <div className="font-normal text-[16px] leading-[24px] tracking-[0.15px] font-Roboto text-left">
          <p>Your web activity is saved to the notebook:</p>
          {/* <p className="mt-5"></p> */}
          {/* {selectedNotebooks.map((item, index) => ( */}
          <div
            // key={`${item.pageId}|${item.cardId}`}
            className="text-lg font-semibold"
          >
            <span className="text-gray-900 font-medium text-[16px] leading-[24px] tracking-[0.5px] font-Roboto text-left">
              {notebook?.label || selectedNotebooks[0].label}
            </span>
            {/* <span className="text-gray-500 ml-2 font-medium text-[16px] leading-[24px] tracking-[0.5px] font-Roboto text-left">
                {item.cardName}
              </span> */}
          </div>
          {/* ))} */}
        </div>
      </div>

      <div className=" bottom-2 right-2 pr-8 font-Roboto font-medium text-[#1457D9] text-[14px] leading-[21px]">
        <button
          className="float-right h-[21px] w-28 pb-[18px] font-medium text-[14px] leading-[21px] text-center font-Roboto"
          onClick={() =>
            window.open(
              `${FRONTEND_HOST}page/${
                notebook?.pageId || selectedNotebooks[0].pageId
              }`
            )
          }
        >
          Open notebook
        </button>
      </div>
    </div>
  );
}

export default WebActivitySaved;
