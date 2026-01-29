import React from 'react';
import radioIcon from '../../../assets/img/blueTick.svg';
import goBackIcon from '../../../assets/img/cancel-icon.svg';
import nihIicon from '../../../assets/img/doc-icon.svg';
// import radioIcon from '../../../../assets/img/radioButton(Huzaifa).svg';
import tickIcon from '../../../assets/img/blueTick.svg';

const SaveHistory = () => {
  return (
    <div className="mb-[50px] flex flex-col justify-center items-start p-4 gap-4 relative w-[448px] min-w-[280px] max-w-[560px] h-[662px] bg-[#F1F5FE] rounded-2xl shadow-[0px_20px_24px_-4px_rgba(0,0,0,0.08),0px_8px_8px_-4px_rgba(0,0,0,0.03)]">
      {/* Header Section */}
      <div className="flex items-center w-[416px] h-[24px] gap-[4px] px-[8px]">
        <button>
          <img src={goBackIcon} alt="goBack-Icon" />
        </button>
        <h3 className="h-[24px] font-roboto font-medium text-[16px] leading-[24px] tracking-[0.5px] text-[#323843]">
          Save history (last 20)
        </h3>
      </div>

      {/* Scrollable Container */}
      <div className="gap-[6px] h-[590px] w-[416px] overflow-y-auto bg-[#F1F5FE] scrollbar-hide">
        {/* White Section - Example of one card */}

        <div className="flex flex-col items-start px-[16px] py-[8px] w-[404px] h-[91px] bg-white rounded-lg mb-4 isolation-auto">
          <div className="flex flex-col items-start w-[372px] h-[75px] gap-1">
            {/* Top Row with Link Text */}
            <div className="flex flex-row items-center w-[372px] h-[22px] gap-[4px]">
              <p className="font-roboto font-medium text-[12px] leading-[18px] text-[#1457D9] text-center">
                Opvee notebook <span className="font-normal">New card</span>
              </p>
            </div>

            {/* Content Section */}
            <div className="flex flex-row items-center gap-[16px] w-[372px] h-[49px]">
              <div className="flex flex-row items-start gap-3 flex-1">
                {/* Icon/Logo */}
                <div className="flex items-center justify-center w-6 h-6 gap-[10px]">
                  <img src={nihIicon} alt="NIH-Icon" />
                </div>

                {/* Text Content */}
                <div className="flex flex-col gap-[4px]">
                  <h3 className="font-roboto font-medium text-[16px] leading-6 text-[#323843]">
                    National Library of Medicine - NIH
                  </h3>
                  <h4 className="font-roboto font-normal text-[14px] leading-[21px] text-[#79849B]">
                    nlm.nih.gov
                  </h4>
                </div>
              </div>

              {/* Checkmark */}
              <img src={tickIcon} alt="check mark" />
            </div>
          </div>
        </div>

        {/* BLOCK-2 Recorded Links Card */}
        <div className="flex flex-col items-start px-4 py-2 w-[404px] h-[89px] bg-white rounded-lg mb-4 isolation-auto">
          <div className="flex flex-row items-center w-[372px] h-[22px] gap-1">
            <span className="font-roboto font-medium text-xs leading-[18px] text-[#1457D9] text-center">
              Opvee notebook
            </span>
            <span className="font-roboto font-medium text-xs leading-[18px] text-[#1457D9] text-center ml-1">
              New card
            </span>
          </div>

          <div className="flex flex-row items-center gap-4 w-[372px] h-[49px]">
            <div className="flex items-center gap-2">
              <img src={radioIcon} alt="radio-icon" />
              <span className="font-roboto text-base leading-6 text-[#323843] w-[314px] h-[24px]">
                30 recorded links
              </span>
            </div>
            <img src={tickIcon} alt="check mark" />
          </div>
        </div>

        {/* BLOCK-3 */}
        <div className="flex flex-col items-start px-[16px] py-[8px] w-[404px] h-[91px] bg-white rounded-lg mb-4 isolation-auto">
          <div className="flex flex-col items-start w-[372px] h-[75px] gap-1">
            {/* Top Row with Link Text */}
            <div className="flex flex-row items-center w-[372px] h-[22px] gap-[4px]">
              <p className="font-roboto font-medium text-[12px] leading-[18px] text-[#1457D9] text-center">
                Opvee notebook <span className="font-normal">New card</span>
              </p>
            </div>

            {/* Content Section */}
            <div className="flex flex-row items-center gap-[16px] w-[372px] h-[49px]">
              <div className="flex flex-row items-start gap-3 flex-1">
                {/* Icon/Logo */}
                <div className="flex items-center justify-center w-6 h-6 gap-[10px]">
                  <img src={nihIicon} alt="NIH-Icon" />
                </div>

                {/* Text Content */}
                <div className="flex flex-col gap-[4px]">
                  <h3 className="font-roboto font-medium text-[16px] leading-6 text-[#323843]">
                    National Library of Medicine - NIH
                  </h3>
                  <h4 className="font-roboto font-normal text-[14px] leading-[21px] text-[#79849B]">
                    nlm.nih.gov
                  </h4>
                </div>
              </div>

              {/* Checkmark */}
              <img src={tickIcon} alt="check mark" />
            </div>
          </div>
        </div>

        {/* BLOCK-4 */}
        <div className="flex flex-col items-start px-[16px] py-[8px] w-[404px] h-[155px] bg-white rounded-lg mb-4 isolation-auto gap-[6px]">
          <div className="flex flex-col items-start w-[372px] h-[139px] gap-[16px]">
            {/* Top Row with Link Text */}
            <div className="gap-[4px] w-[372px] h-[74px]">
              <div className="flex flex-row items-center w-[372px] h-[22px] gap-[4px] py-[2px]">
                <p className="font-roboto font-medium text-[12px] leading-[18px] text-[#1457D9] text-center gap-[10px] h-[18px]">
                  Opvee notebook <span className="font-normal">New card</span>
                </p>
              </div>
              <div className="flex flex-row items-center w-[372px] h-[22px] gap-[4px] py-[2px]">
                <p className="font-roboto font-medium text-[12px] leading-[18px] text-[#1457D9] text-center gap-[10px] h-[18px]">
                  Opvee notebook <span className="font-normal">New card 2</span>
                </p>
              </div>
              <div className="flex flex-row items-center w-[372px] h-[22px] gap-[4px] py-[2px]">
                <p className="font-roboto font-medium text-[12px] leading-[18px] text-[#1457D9] text-center gap-[10px] h-[18px]">
                  Opvee notebook <span className="font-normal">New card 3</span>
                </p>
              </div>
            </div>

            {/* Content Section */}
            <div className="flex flex-row items-center gap-[16px] w-[372px] h-[49px]">
              <div className="flex flex-row items-start gap-3 flex-1">
                {/* Icon/Logo */}
                <div className="flex items-center justify-center w-6 h-6 gap-[10px]">
                  <img src={nihIicon} alt="NIH-Icon" />
                </div>

                {/* Text Content */}
                <div className="flex flex-col gap-[4px]">
                  <h3 className="font-roboto font-medium text-[16px] leading-6 text-[#323843]">
                    National Library of Medicine - NIH
                  </h3>
                  <h4 className="font-roboto font-normal text-[14px] leading-[21px] text-[#79849B]">
                    nlm.nih.gov
                  </h4>
                </div>
              </div>

              {/* Checkmark */}
              <img src={tickIcon} alt="check mark" />
            </div>
          </div>
        </div>

        {/* BLOCK-5 */}
        <div className="flex flex-col items-start px-[16px] py-[8px] w-[404px] h-[91px] bg-white rounded-lg mb-4 isolation-auto">
          <div className="flex flex-col items-start w-[372px] h-[75px] gap-1">
            {/* Top Row with Link Text */}
            <div className="flex flex-row items-center w-[372px] h-[22px] gap-[4px]">
              <p className="font-roboto font-medium text-[12px] leading-[18px] text-[#1457D9] text-center">
                Opvee notebook <span className="font-normal">New card</span>
              </p>
            </div>

            {/* Content Section */}
            <div className="flex flex-row items-center gap-[16px] w-[372px] h-[49px]">
              <div className="flex flex-row items-start gap-3 flex-1">
                {/* Icon/Logo */}
                <div className="flex items-center justify-center w-6 h-6 gap-[10px]">
                  <img src={nihIicon} alt="NIH-Icon" />
                </div>

                {/* Text Content */}
                <div className="flex flex-col gap-[4px]">
                  <h3 className="font-roboto font-medium text-[16px] leading-6 text-[#323843]">
                    National Library of Medicine - NIH
                  </h3>
                  <h4 className="font-roboto font-normal text-[14px] leading-[21px] text-[#79849B]">
                    nlm.nih.gov
                  </h4>
                </div>
              </div>

              {/* Checkmark */}
              <img src={tickIcon} alt="check mark" />
            </div>
          </div>
        </div>

        {/* BLOCK-5 */}
        <div className="flex flex-col items-start px-[16px] py-[8px] w-[404px] h-[91px] bg-white rounded-lg mb-4 isolation-auto">
          <div className="flex flex-col items-start w-[372px] h-[75px] gap-1">
            {/* Top Row with Link Text */}
            <div className="flex flex-row items-center w-[372px] h-[22px] gap-[4px]">
              <p className="font-roboto font-medium text-[12px] leading-[18px] text-[#1457D9] text-center">
                Opvee notebook <span className="font-normal">New card</span>
              </p>
            </div>

            {/* Content Section */}
            <div className="flex flex-row items-center gap-[16px] w-[372px] h-[49px]">
              <div className="flex flex-row items-start gap-3 flex-1">
                {/* Icon/Logo */}
                <div className="flex items-center justify-center w-6 h-6 gap-[10px]">
                  <img src={nihIicon} alt="NIH-Icon" />
                </div>

                {/* Text Content */}
                <div className="flex flex-col gap-[4px]">
                  <h3 className="font-roboto font-medium text-[16px] leading-6 text-[#323843]">
                    National Library of Medicine - NIH
                  </h3>
                  <h4 className="font-roboto font-normal text-[14px] leading-[21px] text-[#79849B]">
                    nlm.nih.gov
                  </h4>
                </div>
              </div>

              {/* Checkmark */}
              <img src={tickIcon} alt="check mark" />
            </div>
          </div>
        </div>

        {/* BLOCK-6 */}
        <div className="flex flex-col items-start px-[16px] py-[8px] w-[404px] h-[91px] bg-white rounded-lg mb-4 isolation-auto">
          <div className="flex flex-col items-start w-[372px] h-[75px] gap-1">
            {/* Top Row with Link Text */}
            <div className="flex flex-row items-center w-[372px] h-[22px] gap-[4px]">
              <p className="font-roboto font-medium text-[12px] leading-[18px] text-[#1457D9] text-center">
                Opvee notebook <span className="font-normal">New card</span>
              </p>
            </div>

            {/* Content Section */}
            <div className="flex flex-row items-center gap-[16px] w-[372px] h-[49px]">
              <div className="flex flex-row items-start gap-3 flex-1">
                {/* Icon/Logo */}
                <div className="flex items-center justify-center w-6 h-6 gap-[10px]">
                  <img src={nihIicon} alt="NIH-Icon" />
                </div>

                {/* Text Content */}
                <div className="flex flex-col gap-[4px]">
                  <h3 className="font-roboto font-medium text-[16px] leading-6 text-[#323843]">
                    National Library of Medicine - NIH
                  </h3>
                  <h4 className="font-roboto font-normal text-[14px] leading-[21px] text-[#79849B]">
                    nlm.nih.gov
                  </h4>
                </div>
              </div>

              {/* Checkmark */}
              <img src={tickIcon} alt="check mark" />
            </div>
          </div>
        </div>

        {/* BLOCK-7 */}
        <div className="flex flex-col items-start px-[16px] py-[8px] w-[404px] h-[91px] bg-white rounded-lg mb-4 isolation-auto">
          <div className="flex flex-col items-start w-[372px] h-[75px] gap-1">
            {/* Top Row with Link Text */}
            <div className="flex flex-row items-center w-[372px] h-[22px] gap-[4px]">
              <p className="font-roboto font-medium text-[12px] leading-[18px] text-[#1457D9] text-center">
                Opvee notebook <span className="font-normal">New card</span>
              </p>
            </div>

            {/* Content Section */}
            <div className="flex flex-row items-center gap-[16px] w-[372px] h-[49px]">
              <div className="flex flex-row items-start gap-3 flex-1">
                {/* Icon/Logo */}
                <div className="flex items-center justify-center w-6 h-6 gap-[10px]">
                  <img src={nihIicon} alt="NIH-Icon" />
                </div>

                {/* Text Content */}
                <div className="flex flex-col gap-[4px]">
                  <h3 className="font-roboto font-medium text-[16px] leading-6 text-[#323843]">
                    National Library of Medicine - NIH
                  </h3>
                  <h4 className="font-roboto font-normal text-[14px] leading-[21px] text-[#79849B]">
                    nlm.nih.gov
                  </h4>
                </div>
              </div>

              {/* Checkmark */}
              <img src={tickIcon} alt="check mark" />
            </div>
          </div>
        </div>

        {/* BLOCK-8 */}
        <div className="flex flex-col items-start px-[16px] py-[8px] w-[404px] h-[91px] bg-white rounded-lg mb-4 isolation-auto">
          <div className="flex flex-col items-start w-[372px] h-[75px] gap-1">
            {/* Top Row with Link Text */}
            <div className="flex flex-row items-center w-[372px] h-[22px] gap-[4px]">
              <p className="font-roboto font-medium text-[12px] leading-[18px] text-[#1457D9] text-center">
                Opvee notebook <span className="font-normal">New card</span>
              </p>
            </div>

            {/* Content Section */}
            <div className="flex flex-row items-center gap-[16px] w-[372px] h-[49px]">
              <div className="flex flex-row items-start gap-3 flex-1">
                {/* Icon/Logo */}
                <div className="flex items-center justify-center w-6 h-6 gap-[10px]">
                  <img src={nihIicon} alt="NIH-Icon" />
                </div>

                {/* Text Content */}
                <div className="flex flex-col gap-[4px]">
                  <h3 className="font-roboto font-medium text-[16px] leading-6 text-[#323843]">
                    National Library of Medicine - NIH
                  </h3>
                  <h4 className="font-roboto font-normal text-[14px] leading-[21px] text-[#79849B]">
                    nlm.nih.gov
                  </h4>
                </div>
              </div>

              {/* Checkmark */}
              <img src={tickIcon} alt="check mark" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SaveHistory;
