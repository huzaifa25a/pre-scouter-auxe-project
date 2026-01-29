import React from 'react';
import internetError from '../../../../assets/img/internetError.svg';

const NoNetwork = () => {
  return (
    <div className="flex flex-col bg-white px-4 py-4 rounded-lg ">
      {/* Login icon */}
      <div className="flex w-full items-center mb-4">
        <img src={internetError} alt="loginIcon" />
        <h3 className="text-black font-semibold text-lg ml-[17px] leading-[25px]">
          Can't connect to Knowledge Accelerator
        </h3>
      </div>
      {/* Login details */}
      <div className="col-span-11 flex flex-col items-start justify-center">
        <p className="text-black font-normal text-sm ml-[38px] leading-6">
          Please ensure you are connected to the Internet and, if applicable,
          corporate VPN.
        </p>
      </div>
    </div>
  );
};

export default NoNetwork;
