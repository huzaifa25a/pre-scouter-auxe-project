import React, { useEffect, useState } from 'react';
import crossButton from '../../../assets/img/cancel-icon.svg';
import LinearDeterminate from './Common/progressBar';

export const Logging_screen = () => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 25; // Increase by 25% every second (100% in 4 sec)
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-row mt-[-10px] ">
      <div className="flex flex-col justify-center items-start w-auto h-auto min-w-[280px] max-w-[560px] rounded-[16px] p-[16px] gap-[16px] bg-[#F1F5FE] shadow-[0px_20px_24px_-4px_rgba(0,0,0,0.08),_0px_8px_8px_-4px_rgba(0,0,0,0.03)]">
        <div className="flex flex-col items-start gap-[8px] w-auto h-auto mb-[-8px]">
          <div className="flex flex-row items-center w-auto h-auto">
            <div className="w-[389px] pt-[16px] gap-[8px]"></div>
            <button onClick={() => window.close()}>
              <img
                src={crossButton}
                alt="Cross-button"
                className="justify-end"
              />
            </button>
          </div>
        </div>
        <div>
          <div className="flex flex-col items-start w-[416px] h-[89px] rounded-[8px] gap-[16px] bg-[#FFFFFF]">
            <div className="py-[8px] px-[16px] gap-[6px]">
              <h3 className="font-roboto font-medium text-[16px] leading-[24px] text-[#323843]">
                Logging in to the Auxee Chrome Extension
              </h3>
            </div>
            <div className="pl-[10px] w-[408px] h-[4px] mt-[30px]">
              <LinearDeterminate />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
