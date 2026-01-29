import React, { useEffect, useState } from 'react';
import blueTick from '../../../../assets/img/blueTick.svg';
import cancelIcon from '../../../../assets/img/cancel-icon.svg';
import gsearchIcon from '../../../../assets/img/gsearchNotify.svg';
import { instances } from '../../../env';
import {
  currentFeatureEnum,
  PopupHeightFullType,
  useNotebookContext,
} from '../Utils/ContextStore';
import LinearDeterminate from './progressBar';
import './scroll.style.css';

export function ConfirmationGsearchSave() {
  const {
    selectedNotebooks,
    setSelectedNotebooks,
    setpopupHeightFull,
    setLinkedUrlError,
    activeProcessingFeature,
    cancelClicked,
    setCancelClicked,
    saveClicked,
    setAdjustClicked,
    setSaveClicked,
  } = useNotebookContext();
  const [notebook, setNotebook] = useState<{
    pageId: string;
    cardid: string | null;
    label: string;
  } | null>(null);
  const [crossClicked, setCrossClicked] = useState<boolean>(false);
  const [selectedValue, setSelectedValue] = useState<number>(0);

  useEffect(() => {
    const getLocalNotebooks = async () => {
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });

      let data;
      if (
        tabs[0].url?.includes('pageId=') &&
        currentFeatureEnum.captureGoogleSearch === 'Capture Google search'
      ) {
        data = await chrome.storage.local.get(
          `selectedNotebooks_${currentFeatureEnum.captureGoogleSearch}_pageId`
        );
        console.log('data notebook', data);

        if (data) {
          const notebookData =
            data[
              `selectedNotebooks_${currentFeatureEnum.captureGoogleSearch}_pageId`
            ];
          setNotebook({
            pageId: notebookData?.pageId || '',
            cardid: notebookData?.cardid || null,
            label: notebookData?.label || '',
          });
        }
      } else if (
        activeProcessingFeature === currentFeatureEnum.captureGoogleSearch
      ) {
        data = await chrome.storage.local.get([
          `selectedNotebooks_Capture Google search`,
        ]);

        const notebookData = data[`selectedNotebooks_Capture Google search`];
        if (notebookData) {
          setNotebook({
            pageId: notebookData.pageId || '',
            cardid: notebookData.cardid || null,
            label: notebookData.label || '',
          });
          setSelectedNotebooks(notebookData);
        }
      }

      const { saveButtonState: localSaveButtonState } =
        await chrome.storage.local.get('saveButtonState');
      setSaveClicked(localSaveButtonState);

      const { selectedValue } = await chrome.storage.local.get('selectedValue');
      setSelectedValue(selectedValue || 0);

      setpopupHeightFull(PopupHeightFullType.small);
    };

    getLocalNotebooks();
  }, [activeProcessingFeature, setpopupHeightFull, saveClicked]);

  chrome.runtime.onMessage.addListener(async function (
    message,
    sender,
    sendResponse
  ) {
    if (message.command === 'gsearchScrapDone') {
      setSaveClicked('Saved');
      setTimeout(async () => {
        await chrome.storage.local.set({ showNotifyGsearch: false });
        // take care of adjsut click
        // todo
        setAdjustClicked(false);
        setSaveClicked('Save');

        await chrome.storage.local.set({ saveButtonState: 'Save' });
        await chrome.storage.local.set({ captureLinked: false });
      }, 3000);
      console.log('messsssssage recieved of done');
      await chrome.storage.local.set({
        activeProcessingFeature: currentFeatureEnum.none,
      });
      await chrome.storage.local.set({ ProgressBar: 100 });
      const { failedLinkedUrls } = await chrome.storage.local.get(
        'failedLinkedUrls'
      );
      console.log('failedLinkedUrls 234', failedLinkedUrls);
      if (failedLinkedUrls?.failedUrls?.length > 0) {
        setLinkedUrlError(true);
      }
      console.log('failedLinkedUrls', failedLinkedUrls);
      console.log(
        'failedLinkedUrls length',
        failedLinkedUrls?.failedUrls?.length
      );

      await chrome.storage.local.set({ adjustClicked: false });
    }
  });

  const handleCancel = () => {
    setpopupHeightFull(PopupHeightFullType.small);
    setCrossClicked(true);
  };

  const handleBackBtn = () => {
    setCrossClicked(false);
  };

  const handleCancelBtn = async () => {
    setCancelClicked(true);
    await chrome.storage.local.set({ cancelClicked: true });
    // setTimeout(async () => {
    //   setCancelClicked(false);
    //   await chrome.storage.local.set({ cancelClicked: false });
    // }, 2000);

    const allKeys = Object.keys(await chrome.storage.local.get());
    for (const key of allKeys) {
      if (
        ![
          'isAuthenticated',
          'accessToken',
          'currentFeature',
          'cancelClicked',
          'googleSearchQuery',
          `selectedNotebooks_Capture web page`,
          `selectedNotebooks_Record web activity`,
          `selectedNotebooks_Capture Google search`,
          'organization',
        ].includes(key)
      ) {
        await chrome.storage.local.remove(key);
      }
    }
  };

  if (cancelClicked) {
    setTimeout(async () => {
      await chrome.storage.local.set({ saveButtonState: 'Save' });
      setSaveClicked('Save');
    }, 2000);
    return (
      <div className="w-[416px] h-[125px] flex items-center justify-center bg-[#F1F5FE]">
        <p className="font-Roboto text-[#323843] text-[14px]">
          Saving Google search canceled.
        </p>
      </div>
    );
  }

  if (crossClicked) {
    return (
      <div className="w-[448px] mt-4">
        <p className="pl-4 pb-2 font-Roboto font-medium text-[16px]">
          {saveClicked === 'Saving'
            ? 'Saving web search:'
            : 'Saving web search:'}
        </p>

        <div className="w-[416px] h-[89px] flex flex-col items-center justify-center bg-[#FFFFFF] p-4 pb-0 rounded-[8px]">
          <div className="flex gap-4 mt-[10px]">
            <button
              onClick={handleBackBtn}
              className="w-[80px] h-[33px] rounded-[33px] bg-[#FFFFFF] text-[#1457D9] px-4 border-[1px] border-[#79849B] hover:text-[#1042A8]"
            >
              Back
            </button>
            <button
              onClick={handleCancelBtn}
              className="w-[136px] h-[33px] bg-[#1457D9] text-white px-4 py-2 rounded-[33px] shadow-md hover:bg-[#1042A8]"
            >
              Cancel Saving
            </button>
          </div>
          <div className="mt-auto w-[100%]">
            <LinearDeterminate />
          </div>
        </div>
        <div className="text-sm font-normal leading-[16.41px] text-[#79849B] pl-4 mt-4">
          <p>Saving continues even while the extension is closed</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-row mt-4">
      <div className="flex flex-col items-center w-[448px] bg-[#F1F5FE]">
        <div className="h-[151px] w-full items-center justify-center contents">
          <div>
            {saveClicked === 'Saving' ? (
              <p className="pl-4 pb-2 font-Roboto font-medium text-[16px]">
                Saving web search:
              </p>
            ) : (
              <p className="pl-4 pb-2 font-Roboto font-medium text-[16px]">
                Web search saved:
              </p>
            )}
            <div className="w-[416px] m-h-[91px] bg-[#FFFFFF] rounded-lg shadow-md pt-[10px] relative scroll-auto">
              <div className="text-lg max-h-[70px] font-semibold flex gap-[10px] pl-4 flex-col scroll overflow-auto">
                {(Array.isArray(selectedNotebooks)
                  ? selectedNotebooks
                  : []
                ).map((notebook, index) => (
                  <button
                    key={index}
                    onClick={async () => {
                      const org = await chrome.storage.local.get(
                        'organization'
                      );
                      const orgKey = org.organization as keyof typeof instances;
                      const FRONTEND_HOST = instances[orgKey]?.FRONTEND_HOST;
                      return (
                        saveClicked !== 'Saving' &&
                        window.open(
                          `${FRONTEND_HOST}page/${
                            notebook?.pageId || selectedNotebooks[0]?.pageId
                          }`
                        )
                      );
                    }}
                    disabled={saveClicked === 'Saving'}
                    className={`flex items-center gap-[8px] group 
                      ${
                        saveClicked === 'Saving'
                          ? 'text-[#8D97AA]'
                          : 'text-[#1457D9]'
                      }
                      ${
                        saveClicked !== 'Saving'
                          ? 'hover:text-[#1042A8] hover:underline'
                          : ''
                      }
                    `}
                  >
                    <div className="flex flex-row max-w-[400px] gap-[6px]">
                      <span
                        className="font-Roboto font-medium text-[12px] leading-[18px] min-w-[80px] max-w-[150px] truncate text-left pr-2"
                        title={`${notebook.label}`}
                      >
                        {notebook?.label || selectedNotebooks[0]?.label}
                      </span>
                      <span className="font-Roboto text-[12px] font-normal leading-[18px] w-auto truncate text-left">
                        {notebook.cardName?.split(' ').slice(0, 3).join(' ')}
                        {notebook.cardName?.split(' ').length > 3 && '...'}
                      </span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex pb-4 pt-4 items-center justify-between pl-4">
                <div className="flex gap-2">
                  <img src={gsearchIcon} alt="Search Icon" />
                  <div className="font-Roboto font-medium text-[16px]">
                    {selectedValue} top results
                  </div>
                </div>
                <div className="mr-6">
                  {saveClicked === 'Saving' ? (
                    <img
                      src={cancelIcon}
                      alt="Cancel Icon"
                      className="cursor-pointer"
                      onClick={handleCancel}
                    />
                  ) : (
                    <img src={blueTick} alt="Blue Tick" />
                  )}
                </div>
              </div>

              {saveClicked === 'Saving' && (
                <div className="ml-[6px] w-[97%]">
                  <LinearDeterminate />
                </div>
              )}
            </div>

            {saveClicked === 'Saving' && (
              <div className="text-sm font-normal leading-[16.41px] text-[#79849B] pl-4 mt-4">
                <p>Saving continues even while the extension is closed</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ConfirmationGsearchSave;
