import React, { useState } from 'react';
import {
  currentFeatureEnum,
  PopupHeightFullType,
  RecordingType,
  useNotebookContext,
} from '../Utils/ContextStore';
import AdjustCard from '../WebpageScraping/AdjustCard';
import InputNotebook from './InputNotebook';
import './scroll.style.css';
import './tailwind.css';
// @ts-ignore: Unreachable code errorF
import GDropDownSelect from '../GoogleResultScraping/GoogleSearchDropdown';
import ErrorScreen from './ErrorScreen';

type Props = {
  currentFeature: string;
  handleReset: () => void;
  isContentSaveDisabled?: boolean;
};
function NotebookSetting(props: Readonly<Props>) {
  const [adjustButtonState, setAdjustButtonState] = useState<number>(0);
  const handleError = (value: string) => {
    setErrorScreen(value);
  };
  const isSaveDisabled = () => {
    if (props.currentFeature === 'internalFiles') {
      // For internal files, check both the content save state and saving state
      return props.isContentSaveDisabled || saveClicked === 'Saving';
    }
    // For other features, maintain existing behavior
    return saveClicked === 'Saving';
  };

  const {
    errorScreen,
    setErrorScreen,
    adjustClicked,
    cancelClicked,
    setCancelClicked,
    currentPageUrl,
    saveClicked,
    selectedNotebooks,
    setSelectedNotebooks,
    setAdjustClicked,
    setSaveClicked,

    isRecording,

    popupHeightFull,
    currentFeature,

    setLinkedUrlError,
    setProgressBar,

    setCapturedWebPageInfo,
    setActiveProcessingFeature,

    setShowNotifyWeb,
  } = useNotebookContext();
  const loadingAlternate = chrome.runtime.getURL('/img/loading-icon.svg');

  const saved = chrome.runtime.getURL('./img/saved-icon.svg');
  const handleAdjustClick = async () => {
    setErrorScreen(false);
    setAdjustClicked(true);
    await chrome.storage.local.set({ adjustClicked: true });
    // You can perform additional state management or actions here
  };

  //
  const handleBackClicked = async () => {
    if (adjustButtonState === 0) {
      setAdjustButtonState(1);
    } else {
      setAdjustButtonState(0);
      setAdjustClicked(false);
      await chrome.storage.local.set({ adjustClicked: false });
    }
  };

  const handleCancel = async () => {
    window.close();

    if (currentFeature === currentFeatureEnum.internalFiles) {
      props.handleReset();
    }
  };

  React.useEffect(() => {
    const getLocalStates = async () => {
      const saveButtonState = await chrome.storage.local.get('saveButtonState');
      const adjustClicked = await chrome.storage.local.get('adjustClicked');

      console.log(
        'saveButtonState===>',
        saveButtonState,
        '\nadjustClicked',
        adjustClicked,
        typeof adjustClicked.adjustClicked
      );
      setSaveClicked(
        !saveButtonState.saveButtonState
          ? 'Save'
          : saveButtonState.saveButtonState
      );
      if (saveButtonState.saveButtonState === 'Error') {
        // alert('Notebook saving Error!');
        handleError('Notebook saving Error!');
        setSaveClicked('Save');
        await chrome.storage.local.set({ captureLinked: false });
        await chrome.storage.local.set({ saveButtonState: 'Save' });
      } else if (saveButtonState.saveButtonState === 'Saved') {
        setTimeout(async () => {
          await chrome.storage.local.set({
            activeProcessingFeature: currentFeatureEnum.none,
          });
          setSaveClicked('Save');
          await chrome.storage.local.set({ showNotifyWeb: false });
          // await chrome.storage.local.set({ showNotifyGsearch: false });
          await chrome.storage.local.set({ capturedWebPageInfo1: '' });
          await chrome.storage.local.set({ capturedWebPageInfo: '' });
          await chrome.storage.local.set({ saveButtonState: 'Save' });
          await chrome.storage.local.set({ captureLinked: false });
        }, 3000);
      } else if (saveButtonState.saveButtonState === 'Saving') {
        await chrome.storage.local.set({ showNotifyWeb: true });
        const { showNotifyWeb } = await chrome.storage.local.get(
          'showNotifyWeb'
        );
        await chrome.storage.local.set({ adjustClicked: true });
        setAdjustClicked(true);
        console.log('showNotifyWeb', showNotifyWeb);
        setShowNotifyWeb(true);
      } else {
        await chrome.storage.local.set({ adjustClicked: false });
        setAdjustClicked(false);
      }
    };
    getLocalStates();
  }, []);

  let activeTab: any;
  const handleSaveClick = async () => {
    if (isSaveDisabled()) {
      return;
    }
    const notebook = selectedNotebooks.filter(
      (notebook) => notebook?.pageId !== ''
    );
    console.log('555', notebook);
    if (!notebook[0]?.pageId) {
      console.log('666');
      setErrorScreen('No Notebook Selected');

      return;
    }
    await chrome.storage.local.set({ saveButtonState: 'Saving' });
    console.log('777');
    setSelectedNotebooks(notebook);
    setCancelClicked(false);
    setErrorScreen(false);
    setProgressBar(0);
    setShowNotifyWeb(true);
    await chrome.storage.local.set({ ProgressBar: 0 });
    await chrome.storage.local.set({ failedLinkedUrls: [] });
    await chrome.storage.local.set({ cancelClicked: false });
    if (isRecording === RecordingType.recording) {
      // alert('Web recording is already in progress!');
      handleError('Web recording is already in progress!');
      return;
    }
    // storing the progress bar progress in the local on click of save button
    if (props.currentFeature === 'Capture Google search') {
      console.log(
        "props.currentFeature === 'Capture Google search'",
        props.currentFeature
      );

      chrome.runtime.sendMessage({ command: 'removeMsButton' });
      setErrorScreen(false);
      setAdjustClicked(true);
      await chrome.storage.local.set({ adjustClicked: true });
      const { adjustClicked } = await chrome.storage.local.get('adjustClicked');
      console.log('adjustClicked111', adjustClicked);

      try {
        await chrome.storage.local.set({ saveButtonState: 'Saving' });
        const { saveButtonState } = await chrome.storage.local.get(
          'saveButtonState'
        );
        console.log('savebutton in gsearch', saveButtonState);

        await chrome.storage.local.set({
          activeProcessingFeature: currentFeatureEnum.captureGoogleSearch,
        });
        setActiveProcessingFeature(currentFeatureEnum.captureGoogleSearch);
        console.log('saveButtonState click:', saveButtonState);
        if (saveButtonState !== 'Saving') {
          console.error('Failed to set saveButtonState');
        }
      } catch (error) {
        console.error('error', error);
      }
      setSaveClicked('Saving');
      await chrome.storage.local.set({ showNotifyGsearch: true });
      const { showNotifyGsearch } = await chrome.storage.local.get(
        'showNotifyGsearch'
      );
      console.log('showNotifyGsearch', showNotifyGsearch);
      let googleSearchQuery = await chrome.storage.local.get(
        'googleSearchQuery'
      );
      googleSearchQuery = googleSearchQuery.googleSearchQuery;
      chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
        if (tabs.length > 0) {
          const GsearchActiveTab = tabs[0];
          if (GsearchActiveTab.id) {
            const tabId = GsearchActiveTab.id;
            console.log('tabId', tabId);
            await chrome.storage.local.set({ GsearchActiveTab: tabId });

            if (!tabId) {
              console.log('No active tabId found!');
              return;
            }
            await chrome.storage.local.set({ googleSearchResults: [] });
            await chrome.storage.local.set({ linkedGsearchUrlsData: [] });
            chrome.runtime
              .sendMessage({
                command: 'gsearchScrapStart',
                gSearchActiveTabDetails: GsearchActiveTab,
                googleSearchQuery: googleSearchQuery,
              })
              .catch(async (error) => {
                console.log(error);
                const e: any = error;
                if (e.toString().includes('Receiving end does not exist')) {
                  await chrome.tabs.reload(tabId);
                  setTimeout(async () => {
                    await chrome.tabs
                      .sendMessage(tabId, {
                        command: 'gsearchScrapStart',
                        gSearchActiveTabDetails: GsearchActiveTab,
                        googleSearchQuery: googleSearchQuery,
                      })
                      .catch(async (err) => {
                        await chrome.storage.local.set({
                          showNotifyGsearch: false,
                        });

                        handleError('error in this page');
                        setSaveClicked('Save');
                        await chrome.storage.local.set({
                          activeProcessingFeature: currentFeatureEnum.none,
                        });
                        await chrome.storage.local.set({
                          saveButtonState: 'Save',
                        });
                      });
                  }, 3000);
                }
              });
          }
        } else {
          console.error('No active tab found.');
        }
      });
    } else if (props.currentFeature === 'Capture web page') {
      setActiveProcessingFeature(currentFeatureEnum.captureWebPage);
      await chrome.storage.local.set({
        activeProcessingFeature: currentFeatureEnum.captureWebPage,
      });

      const captureLinked = await chrome.storage.local.get('captureLinked');
      setSaveClicked('Saving');
      await chrome.storage.local.set({ saveButtonState: 'Saving' });
      await chrome.storage.local.set({ showNotifyWeb: true });

      if (!captureLinked.captureLinked) {
        await chrome.storage.local.set({ capturedWebPageInfo1: '' });
        // // console.log('Selected Notebooks:', selectedNotebooks);
        chrome.tabs.query(
          { active: true, currentWindow: true },
          async (tabs) => {
            if (tabs.length > 0) {
              activeTab = tabs[0];
              await chrome.storage.local.set({ capturedWebPageInfo1: tabs[0] });

              if (activeTab.id) {
                const tabId = activeTab.id;
                if (!tabId) {
                  console.log('No tabId found!');
                  return;
                }
                chrome.tabs
                  .sendMessage(tabId, { command: 'start_scrap' })
                  .catch(async (error) => {
                    console.log(error);
                    const e: any = error;
                    if (e.toString().includes('Receiving end does not exist')) {
                      // console.log('=============');
                      await chrome.tabs.reload(tabId);
                      setTimeout(async () => {
                        await chrome.tabs
                          .sendMessage(tabId, {
                            command: 'start_scrap',
                          })
                          .catch(async (err) => {
                            // console.log('err', err);
                            // alert('errorrr in this page');
                            handleError('error in this page');
                            setSaveClicked('Save');
                            await chrome.storage.local.set({
                              activeProcessingFeature: currentFeatureEnum.none,
                            });
                            await chrome.storage.local.set({
                              saveButtonState: 'Save',
                            });
                          });
                      }, 3000);
                    }
                  });
                await chrome.storage.local.set({ ProgressBar: 50 });
              }
            } else {
              console.error('No active tab found.');
            }
          }
        );
      } else {
        chrome.storage.local.set({ formattedText: '' }, () => {
          console.log('Value saved to chrome.storage.local:');
        });
        setAdjustClicked(true);
        await chrome.storage.local.set({ adjustClicked: true });
        await chrome.storage.local.remove('linkedUrlsData');
        chrome.tabs.query(
          { active: true, currentWindow: true },
          async (tabs) => {
            // Ensure tabs array is not empty and the id is defined
            if (tabs.length > 0 && tabs[0].id !== undefined) {
              const tabId = tabs[0].id;
              setCapturedWebPageInfo(tabs[0]);
              await chrome.storage.local.set({ capturedWebPageInfo: tabs[0] });
              const { capturedWebPageInfo } = await chrome.storage.local.get(
                'capturedWebPageInfo'
              );
              console.log('capturedWebPageInfo==', capturedWebPageInfo);
              // await chrome.storage.local.set({ capturedWebPageInfo1: tabs[0] });
              chrome.tabs
                .sendMessage(tabId, {
                  command: 'extract_linked_URLs',
                  currentTab: tabs[0],
                })
                .catch(async (error) => {
                  console.log(error);
                  const e: any = error;
                  if (e.toString().includes('Receiving end does not exist')) {
                    await chrome.tabs.reload(tabId);
                    setTimeout(async () => {
                      await chrome.tabs
                        .sendMessage(tabId, {
                          command: 'extract_linked_URLs',
                          currentTab: tabs[0],
                        })
                        .catch(async (err) => {
                          handleError('error in this page');
                          setSaveClicked('Save');

                          await chrome.storage.local.set({
                            saveButtonState: 'Save',
                          });
                        });
                    }, 3000);
                  }
                });
            }
          }
        );
      }
    } else if (props.currentFeature === 'internalFiles') {
      await chrome.storage.local.set({ saveButtonState: 'Saving' });
      console.log('internalFiles save clicked!');

      // Get the selected file IDs
      const data1 = await chrome.storage.local.get('selectedFileIds');
      if (data1.selectedFileIds.length === 0) {
        setErrorScreen('No files selected');
        return;
      }
      setSaveClicked('Saving');

      const currentNotebook = await chrome.storage.local.get([
        `selectedNotebooks_${props.currentFeature}`,
      ]);

      console.log('currentNotebook===>', currentNotebook);
      console.log('data1', data1);

      // Get the selected notebooks data
      const selectedNotebooks_internalFiles =
        currentNotebook[`selectedNotebooks_${props.currentFeature}`];

      console.log(
        'selectedNotebooks_internalFiles-->',
        selectedNotebooks_internalFiles
      );

      let pageId;

      // Check if selectedNotebooks_internalFiles is an array or an object
      if (
        Array.isArray(selectedNotebooks_internalFiles) &&
        selectedNotebooks_internalFiles.length > 0
      ) {
        // Case where selectedNotebooks_internalFiles is an array
        pageId = selectedNotebooks_internalFiles[0].pageId;
        console.log(pageId); // This will print the extracted pageId from the array
      } else if (
        selectedNotebooks_internalFiles &&
        selectedNotebooks_internalFiles.pageId
      ) {
        // Case where selectedNotebooks_internalFiles is an object
        pageId = selectedNotebooks_internalFiles.pageId;
        console.log(pageId); // This will print the extracted pageId from the object
      } else {
        console.log('No notebooks found.');
        return;
      }

      const fileName = data1.selectedFileIds.map((file: any) => file.name);
      console.log('filenames ', fileName);

      const fileIds = data1.selectedFileIds.map((file: any) => file.file_id);

      const ShowMSdata = {
        fileName: fileName,
        notebookData: currentNotebook,
      };

      console.log('showMSData', ShowMSdata);

      chrome.storage.local.set({ showMSdata: ShowMSdata }, () => {
        console.log('ShowMSdata has been stored in local storage');
      });

      console.log('fileIds==>', fileIds);

      // Create the payload
      const payload = {
        fileIds: fileIds,
        pageId: pageId,
      };

      console.log('payload==>', payload);

      setTimeout(async () => {
        setSaveClicked('Saved');
        await chrome.storage.local.set({ saveButtonState: 'Saved' });
      }, 3000);

      // Send the save message to the background script
      chrome.runtime.sendMessage({
        command: 'saveInternalFiles',
        data: payload,
      });

      await chrome.storage.local.set({ saveButtonState: 'Saving' });

      // Change save button state after 3 seconds

      // Reset save button state after 6 seconds
      setTimeout(async () => {
        setSaveClicked('Save');
        await chrome.storage.local.set({ saveButtonState: 'Save' });
      }, 6000);
    }
  };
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
    } else if (message.command === 'gsearchScrapDone') {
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
    } else if (message.command === 'gsearchScrapDone1') {
      console.log('messssaaaaage');
      setSaveClicked('Saved');
      await chrome.storage.local.set({ saveButtonState: 'Saved' });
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

      setTimeout(async () => {
        await chrome.storage.local.set({ showNotifyGsearch: false });
        // take care of adjsut click
        // todo
        setAdjustClicked(false);
        setSaveClicked('Save');

        await chrome.storage.local.set({ saveButtonState: 'Save' });
        await chrome.storage.local.set({ captureLinked: false });
      }, 3000);
      await chrome.storage.local.set({ adjustClicked: false });
    } else if (message.command === 'extract_linked_URLs_done_error') {
      await chrome.storage.local.set({ showNotifyWeb: false });

      handleError('Something went wrong!');
      setSaveClicked('Save');
      await chrome.storage.local.set({ saveButtonState: 'Save' });

      setAdjustClicked(false);
      await chrome.storage.local.set({ adjustClicked: false });
    } else if (message.command === 'extract_Gsearch_URLs_done_error') {
      await chrome.storage.local.set({ showNotifyGsearch: false });
      console.log('-------------==============------------');

      handleError('Something went wrong!');
      setSaveClicked('Save');
      await chrome.storage.local.set({ saveButtonState: 'Save' });
      setAdjustClicked(false);
      await chrome.storage.local.set({ adjustClicked: false });
      await chrome.storage.local.set({
        activeProcessingFeature: currentFeatureEnum.none,
      });
    } else if (message.command === 'no_notebook_selected') {
      console.log('-------------==============------------');

      handleError('Notebook not selected!');
      setSaveClicked('Save');
      await chrome.storage.local.set({ saveButtonState: 'Save' });
      setAdjustClicked(false);
      await chrome.storage.local.set({ adjustClicked: false });
      await chrome.storage.local.set({
        activeProcessingFeature: currentFeatureEnum.none,
      });
    } else if (message.command === 'webPageExtractedData') {
      if (saveClicked === 'Saving') {
        // console.log('API calling is in progress!');
        return;
      }
      // isApiCallInProgress = true;
      await chrome.runtime.sendMessage({
        command: 'saveScrapedPageToNotebookRequest',
        data: {
          data: message.data,
          activeTab: activeTab,
          selectedNotebooks: selectedNotebooks,
          requiredCredentials: message.requiredCredentials,
          imageUrl: message.firstImageSrc,
        },
      });
    } else if (message.command === 'updateWebPageSavedStates') {
      setSaveClicked('Saved');

      setActiveProcessingFeature(currentFeatureEnum.captureWebPage);
      console.log('selectedNotebooksselectedNotebooks', selectedNotebooks);
      await chrome.storage.local.set({
        activeProcessingFeature: currentFeatureEnum.none,
      });
      setTimeout(async () => {
        setSaveClicked('Save');
        await chrome.storage.local.set({ saveButtonState: 'Save' });

        const notebook123 = await chrome.storage.local.get(
          'selectedNotebooks_Capture web page'
        );
        console.log('notebook123', notebook123);
        await chrome.storage.local.set({
          ['selectedNotebooks_Capture web page']: selectedNotebooks[0],
        });
        const notebook1234 = await chrome.storage.local.get(
          'selectedNotebooks_Capture web page'
        );
        console.log('notebook1234', notebook1234);
      }, 3000);
    } else if (message.command === 'updateWebPageSavedStatesError') {
      handleError('Something went wrong!');
      setSaveClicked('Save');
      setAdjustClicked(false);
      await chrome.storage.local.set({ adjustClicked: false });
      await chrome.storage.local.set({ saveButtonState: 'Save' });
      await chrome.storage.local.set({
        activeProcessingFeature: currentFeatureEnum.none,
      });
    }
  });
  console.log(
    adjustClicked && !currentPageUrl.includes('https://www.google.com/search')
  );
  return (
    <div id="fIcon">
      {errorScreen && <ErrorScreen />}

      {adjustClicked && props.currentFeature === 'Capture web page' && (
        <AdjustCard />
      )}
      <div
        className={`mt-4 w-full overflow-y-auto px-4 pt-[14px] pb-[14px] flex flex-col bg-white rounded-lg scroll
          ${
            popupHeightFull === PopupHeightFullType.full && adjustClicked
              ? 'h-[308px] !justify-start'
              : 'max-h-80 justify-between'
          }
          ${
            popupHeightFull === PopupHeightFullType.full && !adjustClicked
              ? 'h-[270px] !justify-start'
              : 'max-h-80 justify-between'
          }
        `}
      >
        <div className="flex flex-col mb-2">
          <p className="text-base font-normal text-black flex items-center gap-2">
            {adjustClicked &&
              props.currentFeature === 'Capture Google search' && (
                <span className="flex items-center">
                  <span className="font-normal text-base text-[#323843]">
                    Save to notebook
                  </span>
                  <GDropDownSelect />
                </span>
              )}
            {/* {adjustClicked && props.currentFeature === 'Capture web page' && (
              <span className="font-normal text-base text-[#323843]">
                Save to notebook :
              </span>
            )} */}
          </p>
          {adjustClicked && (
            <p className="text-[11px] font-normal text-[#79849B] mb-2">
              Social media links and Doc files will not be saved
            </p>
          )}
        </div>
        <div>
          <InputNotebook currentFeature={props.currentFeature} />
        </div>
        <div
          className={`flex ${
            !adjustClicked ? 'justify-between' : 'justify-end'
          } mt-4`}
        >
          {/* Todo */}
          {!adjustClicked &&
            props.currentFeature !== 'Record web activity' &&
            props.currentFeature !== 'internalFiles' && (
              <button
                onClick={handleAdjustClick}
                className={`w-[89px] h-[40px] text-sm leading-[21px] rounded-[33px] border-[1px] border-[#79849B] font-Roboto font-medium gap-[10px] px-6 text-[#1457D9] hover:bg-[#F6F7F8] hover:text-[#1042A8]`}
              >
                Adjust
              </button>
            )}
          {adjustClicked && (
            <>
              {adjustButtonState === 0 ? (
                <button
                  onClick={handleBackClicked}
                  disabled={saveClicked === 'Saving'}
                  className={`w-[80px] h-[40px] text-sm leading-[21px] rounded-[33px] border-[1px] border-[#79849B] font-Roboto font-medium px-6 ${
                    saveClicked === 'Saving'
                      ? 'hover:text-[#79849B] text-[#79849B]  bg-[#B9BFCB]'
                      : 'hover:text-[#1042A8] text-[#1457D9] hover:bg-[#F6F7F8]'
                  }`}
                >
                  Back
                </button>
              ) : (
                <button
                  onClick={handleBackClicked}
                  disabled={saveClicked === 'Saving'}
                  className={`w-[180px] h-[40px] text-sm leading-[21px] rounded-[33px] border-[1px] border-[#79849B] font-Roboto font-medium px-6 ${
                    saveClicked === 'Saving'
                      ? 'hover:text-[#79849B] text-[#79849B]'
                      : 'hover:text-[#1042A8] text-[#1457D9] hover:bg-[#F6F7F8]'
                  }`}
                >
                  Are you sure?
                </button>
              )}
            </>
          )}
          <span className="gap-[16px] flex justify-end items-center w-full ">
            {isRecording !== RecordingType.recording && (
              <button
                id="cancel-button"
                // disabled={cancelClicked}
                onClick={handleCancel}
                className={`w-[91px] h-[40px] rounded-[33px] text-sm leading-[21px] font-medium gap-[10px] py-0 px-2 text-[#8D97AA] hover:text-[#1042A8] hover:border-black`}
              >
                Cancel
              </button>
            )}

            {props.currentFeature === 'Record web activity' ? (
              <></>
            ) : saveClicked === 'Saved' ? (
              <button
                disabled={true}
                className={`w-[106px] relative flex justify-center items-center h-[40px] rounded-[33px] border-[1px] bg-[#1457D9] text-sm font-medium py-0 text-[#FFFFFF] transition-all delay-200`}
              >
                <img
                  className="w-4 h-4 absolute translate-y-1/2 top-[10%] left-[18px]"
                  src={saved}
                  alt=""
                />
                <span className="ml-5">Saved</span>
              </button>
            ) : (
              <button
                id="save-button"
                onClick={handleSaveClick}
                disabled={isSaveDisabled()}
                className={`relative h-[40px] rounded-[33px] border-[1px] text-sm leading-[21px] font-medium py-0 text-[#FFFFFF] transition-all delay-200 
                  ${
                    isSaveDisabled()
                      ? 'bg-[#B9BFCB] cursor-not-allowed '
                      : 'bg-[#1457D9] hover:bg-[#1042A8]'
                  } 
                  ${
                    saveClicked !== 'Saving' &&
                    'w-[79px] flex justify-center items-center'
                  }
                  ${saveClicked === 'Saving' && 'w-[106px]'}`}
              >
                {saveClicked === 'Saving' ? (
                  <>
                    <img
                      className="w-9 h-9 absolute translate-y-1/2 -top-[43%] left-2"
                      src={loadingAlternate}
                      alt=""
                    />
                    <span className="ml-5">Saving</span>
                  </>
                ) : (
                  <span>Save</span>
                )}
              </button>
            )}
          </span>
        </div>
        {adjustButtonState === 1 && (
          <p className="text-[#323843] text-[11px] leading-[18px] font-normal font-Roboto p-[3px_0_0_4px;]">
            Changes will not be saved.
          </p>
        )}
      </div>
    </div>
  );
}

export default NotebookSetting;
