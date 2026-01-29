import React, { useEffect, useState } from 'react';
// import { FRONTEND_HOST } from '../../../../../environment';
import blueTick from '../../../../assets/img/blueTick.svg';
import cancelIcon from '../../../../assets/img/cancel-icon.svg';
import { instances } from '../../../env';
import '../../../Popup/index.css';
import {
  currentFeatureEnum,
  PopupHeightFullType,
  useNotebookContext,
} from '../Utils/ContextStore';

import LinearDeterminate from './progressBar';

export function ConfirmationWebSave() {
  const {
    selectedNotebooks,
    setSelectedNotebooks,
    setpopupHeightFull,
    activeProcessingFeature,
    setLinkedUrlError,
    cancelClicked,
    setCancelClicked,
    captureLinked,
    setCaptureLinked,
    saveClicked,
    setSaveClicked,
  } = useNotebookContext();
  const [favicon, setFavicon] = useState<string>();
  const [crossClicked, setCrossClicked] = useState<boolean>(false);
  const [pageTitle, setPageTitle] = useState<string>();
  const [url, seturl] = useState<string>();

  useEffect(() => {
    console.log('inside web notify');
    const getLocalNotebooks = async () => {
      const { saveButtonState: localSaveButtonState } =
        await chrome.storage.local.get('saveButtonState');

      console.log('save state', localSaveButtonState);
      setSaveClicked(localSaveButtonState);
      const { currentFeature } = await chrome.storage.local.get(
        'currentFeature'
      );
      console.log('here is the current feature', currentFeature);
      if (
        (localSaveButtonState === 'Saving' ||
          localSaveButtonState === 'Saved') &&
        currentFeature === currentFeatureEnum.captureWebPage
      ) {
        console.log('inside the feature');
        await chrome.storage.local.set({
          activeProcessingFeature: currentFeatureEnum.captureWebPage,
        });
      }

      let data;
      if (activeProcessingFeature === currentFeatureEnum.captureWebPage) {
        data = await chrome.storage.local.get([
          `selectedNotebooks_Capture web page`,
        ]);
        const notebookData = data[`selectedNotebooks_Capture web page`];
        console.log('notebookData', notebookData);

        setSelectedNotebooks(notebookData);
      }
      console.log('data', data);

      const { captureLinked } = await chrome.storage.local.get('captureLinked');
      const { capturedWebPageInfo1 } = await chrome.storage.local.get(
        'capturedWebPageInfo1'
      );
      console.log('capturedWebPageInfo1', capturedWebPageInfo1);
      const { capturedWebPageInfo } = await chrome.storage.local.get(
        'capturedWebPageInfo'
      );
      console.log('capturedWebPageInfo--', capturedWebPageInfo);
      console.log('============>', captureLinked);
      if (captureLinked) {
        console.log('inside the if');
        setCaptureLinked(true);
        setFavicon(capturedWebPageInfo.favIconUrl);
        setPageTitle(capturedWebPageInfo.title);
        seturl(capturedWebPageInfo.url);
      } else {
        setpopupHeightFull(PopupHeightFullType.small);
        setFavicon(capturedWebPageInfo1.favIconUrl);
        setPageTitle(capturedWebPageInfo1.title);
        seturl(capturedWebPageInfo1.url);
      }

      // await chrome.storage.local.set({ capturedWebPageInfo: '' });
    };
    getLocalNotebooks();
  }, [activeProcessingFeature, setpopupHeightFull, saveClicked]);

  chrome.runtime.onMessage.addListener(async function (
    message,
    sender,
    sendResponse
  ) {
    if (message.command === 'extract_linked_URLs_done') {
      console.log('messsssssage recieved of done1');
      await chrome.storage.local.set({
        activeProcessingFeature: currentFeatureEnum.none,
      });

      setSaveClicked('Saved');
      await chrome.storage.local.set({ saveButtonState: 'Saved' });
      await chrome.storage.local.set({ ProgressBar: 100 });
      setTimeout(async () => {
        await chrome.storage.local.set({ saveButtonState: 'Save' });
        setSaveClicked('Save');
      }, 3000);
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
    console.log('Cancel clicked. Showing new UI...');
    setCrossClicked(true);
  };

  const handleBackBtn = () => {
    console.log('Back button clicked!');
    setCrossClicked(false); // Reset cancel state if necessary
  };

  const handleCancelBtn = async () => {
    console.log('Cancel saving button clicked!');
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
  const truncatedText = () => {
    if (pageTitle && pageTitle.length > 31) {
      return pageTitle.slice(0, 30) + '...';
    }
  };
  if (cancelClicked) {
    setTimeout(async () => {
      await chrome.storage.local.set({ saveButtonState: 'Save' });
      setSaveClicked('Save');
    }, 2000);
    return (
      <div className="w-[416px] h-auto flex items-center justify-center bg-[#F1F5FE] p-4">
        <p className="font-Roboto text-[#323843] text-[14px]">
          Saving web page canceled.
        </p>
      </div>
    );
  }

  if (crossClicked) {
    return (
      <div className="w-[448px] mt-4 ">
        <p className="pl-4 pb-2 font-Roboto font-normal text-[16px]">
          {captureLinked
            ? 'Saving web page and linked content:'
            : saveClicked === 'Saving'
            ? 'Saving web Page:'
            : 'Web page saved:'}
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
          <div className="w-[416px] mt-auto">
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
      {' '}
      {/* Ticket no. 3 fixed by adding this new div container */}
      <div className="flex flex-col items-center w-[448px] bg-[#F1F5FE]">
        <div className="flex-row h-[151px] w-full items-center justify-center contents">
          <div>
            {saveClicked === 'Saving' ? (
              <p className="pl-4 pb-2 font-Roboto font- text-[16px]">
                Saving web page:
              </p>
            ) : (
              <p className="pl-4 pb-2 font-Roboto font-medium text-[16px]">
                Web page saved:
              </p>
            )}
            <div className="w-[416px] m-h-[91px] bg-[#FFFFFF] rounded-lg shadow-md pt-[10px] relative scroll-auto">
              <div className="text-lg max-h-[75px] font-semibold flex gap-[10px] pl-4 flex-col scroll overflow-auto">
                {selectedNotebooks.map((notebook, index) => (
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
                    className={`flex items-center gap-[8px] 
                  ${
                    saveClicked === 'Saving'
                      ? 'text-[#8D97AA]'
                      : 'text-[#1457D9]'
                  } 
                  ${
                    saveClicked !== 'Saving'
                      ? 'hover:text-[#1091a8] hover:underline'
                      : ''
                  }
                `}
                  >
                    {/* Ticket no. 4 has been fixed */}
                    <div className="flex flex-row max-w-[400px] gap-2">
                      <span className="font-Roboto font-medium text-[12px] leading-[18px] max-w-[150px] truncate text-left pr-2">
                        {notebook.label}
                      </span>
                      <span className="font-Roboto text-[12px] font-normal leading-[18px] max-w-[150px] truncate text-left">
                        {notebook.cardName}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
              <div className="flex pb-[10px] pt-2 items-center justify-between pl-4">
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-start gap-[4px]">
                    <div className="flex flex-row items-start gap-3">
                      {favicon && (
                        <img
                          src={favicon}
                          alt="Favicon"
                          className="w-4 h-4 mt-[4px] gap-[10px]"
                        />
                      )}
                      <div className="relative group">
                        <p className="font-Roboto font-medium text-[16px] max-w-[308px] max-h-[24px] overflow-hidden">
                          {' '}
                          {/* Ticket no. 6 fixed */}
                          {truncatedText() || 'No titles scraped'}{' '}
                          {/*Ticket no.2 fixed */}
                        </p>
                        {pageTitle && pageTitle.length > 31 && (
                          <p className="absolute bg-[white] w-[448px] font-Roboto text-[#485060]  font-normal text-[14px] leading-[21px] shadow-[0px_4px_6px_-2px_rgba(16,24,40,0.03),0px_12px_16px_-4px_rgba(16,24,40,0.08)] rounded-md p-[12px] gap-[4px] mt-[8px] hidden group-hover:block z-[9999] ml-[-60px]">
                            {' '}
                            {pageTitle || 'No titles scraped'}{' '}
                          </p>
                        )}
                      </div>
                    </div>
                    <p className="font-roboto font-normal text-[14px] leading-[21px] text-[#79849B] ml-[29px]">
                      {url && url.length > 20
                        ? `${url.substring(0, 20)}...`
                        : url}
                    </p>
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
                    <img className="" src={blueTick} alt="Blue Tick" />
                  )}
                </div>
              </div>
              <div className="ml-[6px] w-[97%]">
                <LinearDeterminate />
              </div>
            </div>
          </div>

          {saveClicked === 'Saving' && (
            <div className="text-sm font-normal leading-[16.41px] text-[#79849B] pl-4 mt-4 w-full">
              <p>Saving continues even while the extension is closed</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export default ConfirmationWebSave;
