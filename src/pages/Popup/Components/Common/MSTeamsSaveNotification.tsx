import React, { useEffect, useState } from 'react';
import { FRONTEND_HOST } from '../../../../../environment';
import './tailwind.css';
const MSTeamsSaveNotification = () => {
  const [showBanner, setShowBanner] = useState(false);
  const [resultData, setResultData] = useState<
    {
      fileName: string;
      cardName: string;
      label: string;
      notebookData: { pageId: string }[];
    }[]
  >([]);

  const crossButton = chrome.runtime.getURL('./img/errorCross-icon.svg');
  const txtIcon = chrome.runtime.getURL('./img/txt-icon.svg');
  const tickIcon = chrome.runtime.getURL('./img/blueTick.svg');
  const pptIcon = chrome.runtime.getURL('./img/pptx.svg');
  const emlIcon = chrome.runtime.getURL('./img/eml-icon.svg');
  const pdfIcon = chrome.runtime.getURL('./img/pdf-icon.svg');
  const xlsIcon = chrome.runtime.getURL('./img/xls-icon.svg');
  const docIcon = chrome.runtime.getURL('./img/doc-icon.svg'); // Add Word icon
  const defaultIcon = chrome.runtime.getURL('./img/default-file.svg'); // Add a default file icon
  useEffect(() => {
    chrome.storage.local.get(['showMSdata'], (result) => {
      const showMSdata = result.showMSdata;
      if (showMSdata) {
        const fileNames = showMSdata.fileName;
        let notebookData =
          showMSdata.notebookData?.selectedNotebooks_internalFiles || [];

        // Ensure notebookData is always an array
        if (!Array.isArray(notebookData)) {
          notebookData = [notebookData]; // Convert object to array
        }

        console.log('notebooks', notebookData);
        chrome.storage.local.set({ savedData: notebookData });

        // Map files with the first notebook entry
        const mappedData = fileNames.map((fileName: string) => ({
          fileName,
          cardName: notebookData[0]?.cardName,
          label: notebookData[0]?.label || notebookData[0]?.pageName,
          notebookData: notebookData,
        }));

        console.log('mappedData', mappedData);
        setResultData(mappedData);
      }
    });
  }, []);

  // Function to get the corresponding icon based on file extension
  const getFileIcon = (fileName: string) => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'ppt':
      case 'pptx':
        return pptIcon;
      case 'pdf':
        return pdfIcon;
      case 'xls':
      case 'xlsx':
        return xlsIcon;
      case 'doc':
      case 'docx':
        return docIcon;
      case 'eml':
        return emlIcon;
      case 'txt':
        return txtIcon;
      default:
        return defaultIcon;
    }
  };

  return (
    <div id="fIcon">
      <div className="flex flex-col justify-center items-start p-4 gap-4 relative w-[448px] min-w-[280px] max-w-[560px] h-auto bg-[#F1F5FE] shadow-[0px_20px_24px_-4px_rgba(0,0,0,0.08),_0px_8px_8px_-4px_rgba(0,0,0,0.03)] rounded-2xl">
        <div className="flex justify-between items-center w-full w-[96%] mb-[-6px] ml-3 ">
          <h3
            style={{
              fontWeight: 500, // Equivalent to font-medium in Tailwind
              fontSize: '16px',
              color: '#323843',
              fontFamily: 'inherit',
            }}
          >
            MS Teams file saved:
          </h3>

          <button
            id="ms-crossIcon"
            className="text-[#79849B] hover:text-[#323843]"
            onClick={() => {
              window.close();
            }}
          >
            <img src={crossButton} alt="cross-button" />
          </button>
        </div>

        <div className="w-full space-y-3">
          {resultData.map(
            (data, index) => (
              console.log('resultdata', resultData),
              (
                <div
                  key={index}
                  className="pt-0 p-4 bg-white shadow-md rounded-lg relative border border-[#E0E6F2]"
                >
                  <button
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px', // Equivalent to gap-2 in Tailwind (0.5rem)
                      color: '#1457D9',
                      fontSize: '14px',
                      fontWeight: 500, // Equivalent to font-medium in Tailwind
                      fontFamily: 'inherit',
                      background: 'none', // Removes default button background
                      border: 'none', // Removes default button border
                      padding: 0, // Removes padding
                      cursor: 'pointer', // Makes it look like a clickable buttonInternal Files
                      textDecoration: 'none', // Ensures no underline by default
                      transition: 'color 0.2s ease-in-out',
                      marginBottom: '10px', // Smooth transition for color change
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.textDecoration = 'underline';
                      e.currentTarget.style.color = '#1042A8';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.textDecoration = 'none';
                      e.currentTarget.style.color = '#1457D9'; // Reset to original color
                    }}
                    onFocus={(e) => {
                      e.currentTarget.style.textDecoration = 'underline';
                      e.currentTarget.style.color = '#1042A8';
                    }}
                    onBlur={(e) => {
                      e.currentTarget.style.textDecoration = 'none';
                      e.currentTarget.style.color = '#1457D9'; // Reset to original color
                    }}
                    onClick={() => {
                      const pageId = data.notebookData?.[0]?.pageId; // Get the first notebook's pageId
                      if (pageId) {
                        window.open(`${FRONTEND_HOST}page/${pageId}`, '_blank'); // Open in a new tab
                      } else {
                        console.warn('Page ID not found');
                      }
                    }}
                    tabIndex={0} // Ensures it's focusable via keyboard
                  >
                    <span>{data.label}</span>
                    <span
                      style={{
                        fontSize: '13px',
                        fontWeight: 400, // Equivalent to font-normal in Tailwind
                        fontFamily: 'inherit',
                      }}
                    >
                      {data.cardName}
                    </span>
                  </button>

                  {/* File Entry */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img
                        src={getFileIcon(data.fileName)}
                        alt="file-icon"
                        className="h-6 w-6"
                      />
                      <div className="flex flex-col">
                        <span
                          onMouseLeave={() => setShowBanner(false)}
                          onMouseEnter={() => setShowBanner(true)}
                          className="text-[14px] font-medium text-[#323843] max-w-[260px] truncate"
                        >
                          {data.fileName}
                        </span>
                        {/* <MSFileName fileName={data.fileName} /> */}
                        {(!showBanner || data.fileName.length < 38) && (
                          <span className="text-[12px] text-[#79849B] max-w-[260px] truncate">
                            {data.label}
                          </span>
                        )}
                      </div>
                    </div>
                    <img src={tickIcon} alt="tick-icon" />
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      // width: 'max'
                      justifyContent: 'center',
                      // textAlign: 'center',
                      alignItems: 'center',
                      // position:
                    }}
                  >
                    {showBanner && data.fileName.length > 38 && (
                      <div
                        style={{
                          fontFamily: 'inherit',
                          fontWeight: '400',
                          width: '424px',
                          maxHeight: 'auto',
                          borderRadius: '8px',
                          padding: '12px',
                          gap: '4px',
                          background: '#ffffff',
                          color: '#485060',
                          boxShadow:
                            '0px 4px 6px -2px #1018280D, 0px 12px 16px -4px #10182814',
                          // position: 'relative',
                          // left: '-36px',
                          fontSize: '14px',
                          lineHeight: '21px',
                        }}
                      >
                        {data.fileName}
                      </div>
                    )}
                  </div>
                  <div className="absolute bottom-0 left-0 w-full h-[4px] bg-[#1457D9] rounded-b-lg"></div>
                </div>
              )
            )
          )}
        </div>
      </div>
    </div>
  );
};

export default MSTeamsSaveNotification;
