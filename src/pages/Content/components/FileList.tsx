import React, { useEffect, useState } from 'react';
// import { BE_HOST } from '../../../../environment';
import { getAccessToken } from '../../Background/backgroundApiRequests';
import { instances } from '../../env';
import NotebookSetting from '../../Popup/Components/Common/NotebookSetting';
import { currentFeatureEnum } from '../../Popup/Components/Utils/ContextStore';
import { useContentContext } from '../Utils/ContentContextStore';

import './style.css';
interface Notebook {
  pageId: string;
  pageName: string;
  cardId: string;
  cardName: string;
  ownerName: string;
  collaborators: [
    {
      userId: string;
      name: string;
      role: string;
    }
  ];
  // webPageCards?: WebPageCard[];
}
interface FileItem {
  file_id: string;
  name: string;
  file_path: string;
  extension: string;
}

const getIconForFileType = (extension: string) => {
  const pdfIcon = chrome.runtime.getURL('/img/pdf-icon.svg');
  const pptIcon = chrome.runtime.getURL('/img/pptx.svg');
  const emlIcon = chrome.runtime.getURL('./img/eml-icon.svg');
  const xlsIcon = chrome.runtime.getURL('/img/xls-icon.svg');
  const docIcon = chrome.runtime.getURL('./img/doc-icon.svg');
  const txtIcon = chrome.runtime.getURL('./img/txt-icon.svg');
  const defaultIcon = chrome.runtime.getURL('/img/ppt-icon.svg');

  switch (extension) {
    case 'txt':
      return <img src={txtIcon} alt="txt Icon" className="w-8 h-8" />;
    case 'doc':
      return <img src={docIcon} alt="doc Icon" className="w-8 h-8" />;
    case 'pdf':
      return <img src={pdfIcon} alt="PDF Icon" className="w-8 h-8" />;
    case 'xls':
      return <img src={xlsIcon} alt="xls Icon" className="w-8 h-8" />;
    case 'pptx':
      return <img src={pptIcon} alt="PPT Icon" className="w-8 h-8" />;
    case 'eml':
      return <img src={emlIcon} alt="eml Icon" className="w-8 h-8" />;

    default:
      return <img src={defaultIcon} alt="Default Icon" className="w-8 h-8" />;
  }
};

const FileList = (props: any) => {
  const [fileData, setFileData] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFileIds, setSelectedFileIds] = useState<
    { file_id: string; name: string }[]
  >([]);
  const [tooltipFile, setTooltipFile] = useState<string | null>(null);

  const {
    showNewComponent,
    setShowNewComponent,
    showCheckboxes,
    setShowCheckboxes,
  } = useContentContext();

  useEffect(() => {
    const fetchFileData = async () => {
      try {
        const queryParams = new URLSearchParams(window.location.search);
        const searchQuery = queryParams.get('q');
        console.log('search query:', searchQuery);

        const accessToken = await getAccessToken();
        const org = await chrome.storage.local.get('organization');
        const orgKey = org.organization as keyof typeof instances;
        const BE_HOST = instances[orgKey]?.BE_HOST;
        const response = await fetch(
          `${BE_HOST}/chat/ms-files?q=${searchQuery}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: accessToken,
            },
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch file data');
        }

        const result = await response.json();
        console.log('File data response:', result);

        if (result.status === 'success' && Array.isArray(result.data)) {
          setFileData(result.data);
        } else {
          throw new Error(result.message || 'Invalid response format');
        }
      } catch (err: any) {
        setError(err.message || 'An error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchFileData();

    if (showCheckboxes) {
      chrome.storage.local.get(['selectedFileIds'], (result) => {
        if (Array.isArray(result.selectedFileIds)) {
          setSelectedFileIds(result.selectedFileIds);
        }
      });
    }
  }, [showCheckboxes]);

  useEffect(() => {
    if (!showNewComponent || !showCheckboxes) {
      setSelectedFileIds([]);
      chrome.storage.local.remove(['selectedFileIds']);
    }
  }, [showNewComponent, showCheckboxes]);

  const handleCheckboxChange = (
    fileId: string,
    fileName: string,
    checked: boolean
  ) => {
    setSelectedFileIds((prevIds) => {
      const newIds = checked
        ? [...prevIds, { file_id: fileId, name: fileName }]
        : prevIds.filter((file) => file.file_id !== fileId);

      if (showCheckboxes) {
        chrome.storage.local.set({ selectedFileIds: newIds });
      }

      return newIds;
    });
  };

  const handleButtonClick = async () => {
    setShowCheckboxes(true);
    setShowNewComponent(true);
  };

  const handleMouseEnter = (fileId: string) => {
    setTooltipFile(fileId);
  };

  const handleMouseLeave = () => {
    setTooltipFile(null);
  };

  if (loading) {
    return <p>Loading...</p>;
  }

  if (error) {
    return <p className="text-red-500">{error}</p>;
  }

  return (
    <div id="fIcn">
      <div className="w-full h-full bg-[#F1F5FE] p-4 border-spacing-1 rounded">
        <div className="p-4 rounded-md bg-white max-h-screen w-[429px]">
          <h3
            style={{
              fontFamily: 'inherit',
              fontSize: '18px', // Equivalent to text-lg in Tailwind (1.125rem)
              fontWeight: 400, // Normal weight
              marginBottom: '8px', // Equivalent to mb-2 in Tailwind (0.5rem)
              color: '#1D1B20',
            }}
          >
            MS Teams Files
          </h3>

          <p
            style={{
              fontFamily: 'inherit',
              fontSize: '14px',
              fontWeight: 400,
              lineHeight: '20px',
              letterSpacing: '0.25px',
              textAlign: 'left',
              textUnderlinePosition: 'from-font',
              textDecorationSkipInk: 'none',
              color: '#485060',
              marginBottom: '16px',
            }}
          >
            {fileData.length} internal MS Teams documents are found related to
            the query.
          </p>

          <div className="overflow-y-auto max-h-[216px] scrollBar pr-1">
            <ul className="space-y-3">
              {fileData.map((file) => (
                <React.Fragment key={file.file_id}>
                  <li
                    key={file.file_id}
                    className={`flex items-center space-x-4 p-2 rounded-md ${
                      selectedFileIds.some((f) => f.file_id === file.file_id)
                        ? 'bg-[#F6F7F8]'
                        : ''
                    }`}
                  >
                    <div className="flex-1 flex items-center">
                      <div
                        className="flex-1 flex relative flex-col"
                        onMouseEnter={() => handleMouseEnter(file.file_id)}
                        onMouseLeave={handleMouseLeave}
                      >
                        <div className="flex flex-row items-center">
                          <span>{getIconForFileType(file.extension)}</span>
                          <div
                            className="max-w-[276px] truncate font-roboto text-[16px]"
                            style={{
                              marginLeft: '16px', // Equivalent to ml-4 in Tailwind (1rem)
                              // fontFamily: 'inherit',
                              color: '#323843',
                              fontWeight: 400, // Normal weight
                              lineHeight: '24px',
                              letterSpacing: '0.50px',
                              position: 'relative',
                            }}
                          >
                            {file.name}
                          </div>
                          {showCheckboxes && (
                            <div
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                marginLeft: 'auto',
                              }}
                            >
                              <label
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  cursor: 'pointer',
                                  position: 'relative',
                                }}
                              >
                                <input
                                  type="checkbox"
                                  id={`check-${file.file_id}`}
                                  checked={selectedFileIds.some(
                                    (f) => f.file_id === file.file_id
                                  )}
                                  onChange={(e) =>
                                    handleCheckboxChange(
                                      file.file_id,
                                      file.name,
                                      e.target.checked
                                    )
                                  }
                                  style={{
                                    height: '20px',
                                    width: '20px',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s',
                                    appearance: 'none',
                                    borderRadius: '4px',
                                    border: '1px solid #CBD5E0',
                                    backgroundColor: selectedFileIds.some(
                                      (f) => f.file_id === file.file_id
                                    )
                                      ? '#2563EB'
                                      : 'transparent',
                                    borderColor: selectedFileIds.some(
                                      (f) => f.file_id === file.file_id
                                    )
                                      ? '#2563EB'
                                      : '#CBD5E0',
                                  }}
                                />
                                <span
                                  style={{
                                    position: 'absolute',
                                    color: 'white',
                                    opacity: selectedFileIds.some(
                                      (f) => f.file_id === file.file_id
                                    )
                                      ? 1
                                      : 0,
                                    top: '50%',
                                    left: '50%',
                                    transform: 'translate(-50%, -50%)',
                                  }}
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="14"
                                    height="14"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                    stroke="currentColor"
                                    strokeWidth="1"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                      clipRule="evenodd"
                                    ></path>
                                  </svg>
                                </span>
                              </label>
                            </div>
                          )}
                        </div>
                        {tooltipFile === file.file_id &&
                          file.name.length > 30 && (
                            <div
                              className="font-roboto"
                              style={{
                                backgroundColor: 'white',
                                color: '#485060',
                                borderRadius: '8px',
                                padding: '12px',
                                gap: '4px',
                                justifyContent: 'space-between',
                                fontSize: '14px',
                                fontWeight: 400,
                                lineHeight: '21px',
                                letterSpacing: '0%',
                                width: 'auto', //448px fixed according to figma
                                height: 'auto', //129px auto according to figma
                                zIndex: 999,
                                textWrap: 'initial',
                                marginTop: '4px',
                                boxShadow:
                                  '0px 4px 6px -2px rgba(16, 24, 40, 0.03), 0px 12px 16px -4px rgba(16, 24, 40, 0.08)',
                                border: '1px solid rgb(247 248 248)', // Added light border
                              }}
                            >
                              {file.name}
                            </div>
                          )}
                      </div>
                    </div>
                  </li>

                  {<hr className="my-2 border-t border-gray-300" />}
                </React.Fragment>
              ))}
            </ul>
          </div>

          {fileData.length > 0 && !showNewComponent ? (
            <button
              onClick={handleButtonClick}
              className="w-full rounded-md p-4 flex justify-end"
            >
              <p className="text-blue-600 font-medium text-[14px] leading-[21px] text-center pb-4">
                Add files to notebook
              </p>
            </button>
          ) : null}
          {showNewComponent ? (
            <NotebookSetting
              currentFeature={currentFeatureEnum.internalFiles}
              handleReset={props.handleReset}
              isContentSaveDisabled={selectedFileIds.length === 0}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default FileList;
