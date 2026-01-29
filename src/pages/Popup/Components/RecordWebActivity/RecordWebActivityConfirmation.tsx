import React from 'react';

const RecordWebActivityConfirmation = ({ setWebActivityTimeScreen }: any) => {
  const handleContinue = async () => {
    await chrome.runtime.sendMessage({
      command: 'startRecordWebActivityTimer',
    });
    window.close();
  };
  return (
    <div className="">
      <p className="font-normal text-base">Are you still recording?</p>
      <div className="flex mt-4 pl-12 gap-4">
        <button
          onClick={() => {
            setWebActivityTimeScreen(false);
          }}
          className={`w-[184px] h-[40px] text-sm leading-[21px] rounded-[33px] border-[1px] border-[#79849B] font-Roboto font-medium gap-[10px] text-[#1457D9] hover:bg-[#F6F7F8] hover:text-[#1042A8]`}
        >
          Review links and stop
        </button>
        <button
          onClick={handleContinue}
          className={`w-[168px] relative flex justify-center items-center h-[40px] rounded-[33px] border-[1px] bg-[#1457D9] text-sm font-medium py-0 text-[#FFFFFF] transition-all delay-200`}
        >
          Continue recording
        </button>
      </div>
    </div>
  );
};

export default RecordWebActivityConfirmation;
