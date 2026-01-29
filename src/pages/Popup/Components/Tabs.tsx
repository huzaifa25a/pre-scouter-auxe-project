import * as React from 'react';
import captureGoogleSearch from '../../../assets/img/captureGoogleSearch-icon.svg';
import captureGoogleSearchActive from '../../../assets/img/captureGoogleSearchActive-icon.svg';
import captureWebPage from '../../../assets/img/captureWebPage-icon.svg';
import captureWebPageActive from '../../../assets/img/captureWebPageActive-icon.svg';
import LinksNotCaptured from './Common/LinksNotCapturedError';
import NotebookSetting from './Common/NotebookSetting';
import { ConfirmationGsearchSave } from './Common/NotifyGsearch';
import { ConfirmationWebSave } from './Common/NotifyWebpage';
import CaptureGoogleSearch from './GoogleResultScraping/CaptureGoogleSearch';
import MsTeamSearchCard from './GoogleResultScraping/MsTeamSearchCard';
import RecordWebActivityConfirmation from './RecordWebActivity/RecordWebActivityConfirmation';
import RecordWebActivityHome from './RecordWebActivity/RecordWebActivityHome';
import RecordWebActivitySavingTo from './RecordWebActivity/RecordWebActivitySavingTo';
import ItemList from './RecordWebActivity/RemoveNotebookWebActivity';
import WebActivitySaved from './RecordWebActivity/WebActivitySaved';
import WebActivitySaving from './RecordWebActivity/WebActivitySaving';
import {
  currentFeatureEnum,
  RecordingType,
  useNotebookContext,
} from './Utils/ContextStore';
import CaptureWebPage from './WebpageScraping/CaptureWebPage';

interface props {
  value: number;
  index: number;
  children: any;
}
function CustomTabPanel(props: Readonly<props>) {
  const { children, value, index, ...other } = props;
  const { setpopupHeightFull, popupHeightFull } = useNotebookContext();
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
      className={`

        h-full
        `}
    >
      {value === index && <div className="">{children}</div>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `simple-tab-${index}`,
    'aria-controls': `simple-tabpanel-${index}`,
  };
}

interface Props {
  currentPageUrl: string;
}
export default function Tab(Props: Readonly<Props>) {
  const [value, setValue] = React.useState(0);

  const {
    isRecording,
    setIsRecording,
    setErrorScreen,
    saveClicked,
    stopRecordingButtonClicked,
    currentFeature,
    activeProcessingFeature,
    setActiveProcessingFeature,
    setCurrentFeature,
    setSaveClicked,
    linkedUrlError,
    setStopRecordingButtonClicked,
    showNotifyWeb,
    setShowNotifyWeb,
    showNotifyGsearch,
    setShowNotifyGsearch,
  } = useNotebookContext();

  const [webActivityTimeScreen, setWebActivityTimeScreen] =
    React.useState(false);

  const Loader = () => <div>Loading...</div>;

  const [isLoading, setIsLoading] = React.useState(true); // State for loading

  React.useEffect(() => {
    setIsLoading(false); // Set loading to false once data is fetched
    console.log('currrrrrrrrrr', currentFeatureEnum);
    console.log('ddddd', currentFeature);
    console.log('setWebActivityTimeScreen', webActivityTimeScreen);
    if (Props.currentPageUrl.includes('chrome://')) {
      setCurrentFeature(currentFeatureEnum.chromeTabs);
    } else if (Props.currentPageUrl.includes('https://www.google.com/search')) {
      setCurrentFeature(currentFeatureEnum.captureGoogleSearch);
    } else {
      console.log('inside the web page function');
      setCurrentFeature(currentFeatureEnum.captureWebPage);
    }
    console.log('tabs working!');
    const checkForLocalStates = async () => {
      const resultfortoggle = await chrome.storage.local.get('MsToggle');
      console.log('resultfortoggle', resultfortoggle);
      const { recordWebActivityTimeOver } = await chrome.storage.local.get(
        'recordWebActivityTimeOver'
      );
      setWebActivityTimeScreen(recordWebActivityTimeOver);
      const { stopRecordingButtonClicked } = await chrome.storage.local.get(
        'stopRecordingButtonClicked'
      );

      const { saveButtonState } = await chrome.storage.local.get(
        'saveButtonState'
      );
      console.log('saveButtonState', saveButtonState);
      if (saveButtonState) {
        setSaveClicked(saveButtonState);
      }

      const { showNotifyWeb } = await chrome.storage.local.get('showNotifyWeb');
      console.log('setShowNotifyWeb', showNotifyWeb);
      if (showNotifyWeb) {
        setShowNotifyWeb(true);
      }
      const { showNotifyGsearch } = await chrome.storage.local.get(
        'showNotifyGsearch'
      );
      console.log('ssss', showNotifyGsearch);
      if (showNotifyGsearch) {
        setShowNotifyGsearch(true);
      }
      console.log('showNotifyGsearch', showNotifyGsearch);
      const processingFeature = await chrome.storage.local.get(
        'activeProcessingFeature'
      );
      console.log('processingFeature', processingFeature);
      if (processingFeature?.activeProcessingFeature) {
        setActiveProcessingFeature(processingFeature.activeProcessingFeature);
      }
      console.log('stopRecordingButtonClicked', stopRecordingButtonClicked);
      setStopRecordingButtonClicked(stopRecordingButtonClicked);
      const recording = await chrome.storage.local.get('isRecording');
      console.log('recording', recording.isRecording);
      const result = await chrome.storage.local.get('currentFeature');
      const currentFeature = result.currentFeature;
      setIsRecording(recording.isRecording || RecordingType.idle);
      if (currentFeature === currentFeatureEnum.recordWebActivity) {
        setValue(1);
        setCurrentFeature(currentFeatureEnum.recordWebActivity);
      }
    };

    checkForLocalStates();
  }, []);
  const handleChange = async (index: number) => {
    setValue(index);
    setErrorScreen(false);
    const processingFeature = await chrome.storage.local.get(
      'activeProcessingFeature'
    );
    console.log('processingFeature==>1', processingFeature);
    if (processingFeature?.activeProcessingFeature) {
      setActiveProcessingFeature(processingFeature.activeProcessingFeature);
    }
    if (Props.currentPageUrl.includes('https://www.google.com/search')) {
      switch (index) {
        case 0:
          console.log('0', currentFeatureEnum.captureGoogleSearch);
          setCurrentFeature(currentFeatureEnum.captureGoogleSearch);
          await chrome.storage.local.set({
            currentFeature: currentFeatureEnum.captureGoogleSearch,
          });
          break;

        case 1:
          console.log('1', currentFeatureEnum.recordWebActivity);
          setCurrentFeature(currentFeatureEnum.recordWebActivity);
          await chrome.storage.local.set({
            currentFeature: currentFeatureEnum.recordWebActivity,
          });
          break;
      }
    }
    if (Props.currentPageUrl.includes('chrome://')) {
      switch (index) {
        case 0:
          console.log('chrome', currentFeatureEnum.chromeTabs);
          setCurrentFeature(currentFeatureEnum.chromeTabs);
          await chrome.storage.local.set({
            currentFeature: currentFeatureEnum.chromeTabs,
          });
          break;

        case 1:
          console.log('234567', currentFeatureEnum.recordWebActivity);
          setCurrentFeature(currentFeatureEnum.recordWebActivity);
          await chrome.storage.local.set({
            currentFeature: currentFeatureEnum.recordWebActivity,
          });
          break;
      }
    }
    if (
      !Props.currentPageUrl.includes('https://www.google.com/search') &&
      !Props.currentPageUrl.includes('chrome://')
    ) {
      switch (index) {
        case 0:
          console.log('===>>>>', currentFeatureEnum.captureWebPage);
          setCurrentFeature(currentFeatureEnum.captureWebPage);
          await chrome.storage.local.set({
            currentFeature: currentFeatureEnum.captureWebPage,
          });
          break;

        case 1:
          console.log('===>>>>--', currentFeatureEnum.recordWebActivity);
          setCurrentFeature(currentFeatureEnum.recordWebActivity);
          await chrome.storage.local.set({
            currentFeature: currentFeatureEnum.recordWebActivity,
          });
          break;
      }
    }
    console.log('activeProcessingFeature', activeProcessingFeature);
    console.log('currentFeature', currentFeature);
  };

  // message listner
  chrome.runtime.onMessage.addListener(
    async (message: any, sender, sendResponse) => {
      try {
        console.log(message.command);
        if (message.command === 'recordWebActivityTimeOver') {
          setWebActivityTimeScreen(message.status);
        }
      } catch (e) {
        console.log('tabss', e);
      }
    }
  );

  return (
    <div className="w-full">
      <div className="bg-background-primary py-2 px-4 rounded-full">
        <div className=" -ml-[3px] gap-2">
          <button
            className={`ml-[4px] flex items-center py-2 gap-2  w-1/2 rounded-full bg-background-primary ${
              value === 0
                ? 'bg-white font-bold'
                : 'bg-transparent hover:bg-[#F1F5FE]'
            } ${
              Props.currentPageUrl.includes('https://www.google.com/search')
                ? 'px-3'
                : 'px-2'
            }`}
            onClick={() => handleChange(0)}
            {...a11yProps(0)}
          >
            {Props.currentPageUrl.includes('https://www.google.com/search') ? (
              <>
                <img
                  className="w-[19px] h-[19px]"
                  src={
                    value === 0
                      ? captureGoogleSearchActive
                      : captureGoogleSearch
                  }
                  alt="Google"
                />
                <span
                  className={`text-lg !m-0 font-medium ${
                    value === 0 ? 'text-black' : 'text-fade-primary'
                  }`}
                >
                  Save web search
                </span>
              </>
            ) : (
              <>
                <img
                  className="w-[19px] h-[19px]"
                  src={value === 0 ? captureWebPageActive : captureWebPage}
                  alt="Web"
                />
                <span
                  className={`text-lg !m-0 font-medium ${
                    value === 0 ? 'text-black' : 'text-fade-primary'
                  }`}
                >
                  Save web page
                </span>
              </>
            )}
          </button>
        </div>
      </div>
      <CustomTabPanel value={value} index={0}>
        {currentFeature === currentFeatureEnum.chromeTabs ? (
          <div className="flex flex-col items-center mt-6">
            <p className="text-base text-black font-medium">
              Extensions don't work on Chrome pages!
            </p>
            <p className="text-base text-blue-500 font-medium">
              Try it on different pages.
            </p>
          </div>
        ) : (
          <>
            {isLoading ? (
              <Loader /> // Show the loader if data is still loading
            ) : (
              <>
                {currentFeature === currentFeatureEnum.captureWebPage &&
                  (console.log(
                    'currentFeatureEnum.captureWebPage1111',
                    currentFeature
                  ),
                  (
                    <>
                      {activeProcessingFeature !== currentFeatureEnum.none &&
                      saveClicked === 'Saved' ? (
                        <>
                          {/* <div className="mt-4">
                            <ConfirmationWebSave />
                          </div> */}

                          <div className=" pl-[5px]">
                            {activeProcessingFeature ===
                            currentFeatureEnum.captureWebPage ? (
                              (console.log(
                                'inside the gsearch save1',
                                activeProcessingFeature
                              ),
                              (<ConfirmationWebSave />))
                            ) : (
                              <ConfirmationGsearchSave />
                            )}
                          </div>
                        </>
                      ) : saveClicked === 'Saving' ? (
                        <>
                          {activeProcessingFeature ===
                          currentFeatureEnum.captureWebPage
                            ? (console.log(
                                'inside the gsearch save2',
                                activeProcessingFeature
                              ),
                              (<ConfirmationWebSave />))
                            : (console.log(
                                'inside the gsearch save3',
                                activeProcessingFeature
                              ),
                              (<ConfirmationGsearchSave />))}
                        </>
                      ) : (
                        <>
                          {activeProcessingFeature ===
                          currentFeatureEnum.captureGoogleSearch ? (
                            (console.log(
                              'inside the gsearch save4',
                              activeProcessingFeature
                            ),
                            (<CaptureWebPage />))
                          ) : (
                            <div className="">
                              {currentFeatureEnum.captureWebPage ? (
                                <CaptureWebPage />
                              ) : (
                                <ConfirmationGsearchSave />
                              )}
                            </div>
                          )}
                          <NotebookSetting
                            handleReset={() => {}}
                            currentFeature={currentFeatureEnum.captureWebPage}
                          />
                          {/* <SaveHistory /> */}
                        </>
                      )}
                    </>
                  ))}
                {currentFeature === currentFeatureEnum.captureGoogleSearch &&
                  (console.log(
                    'currentFeatureEnum.captureGoogleSearch2222',
                    currentFeature
                  ),
                  (
                    <>
                      {activeProcessingFeature !== currentFeatureEnum.none &&
                      saveClicked === 'Saved' ? (
                        <>
                          {linkedUrlError && (
                            <LinksNotCaptured value={'error'} />
                          )}
                          <div className=" pl-[5px]">
                            {activeProcessingFeature ===
                            currentFeatureEnum.captureGoogleSearch ? (
                              (console.log(
                                'inside the gsearch save1',
                                activeProcessingFeature
                              ),
                              (<ConfirmationGsearchSave />))
                            ) : (
                              <ConfirmationWebSave />
                            )}
                          </div>
                        </>
                      ) : saveClicked === 'Saving' ? (
                        <>
                          {activeProcessingFeature ===
                          currentFeatureEnum.captureGoogleSearch
                            ? (console.log(
                                'inside the gsearch save2',
                                activeProcessingFeature
                              ),
                              (<ConfirmationGsearchSave />))
                            : (console.log(
                                'inside the gsearch save3',
                                activeProcessingFeature
                              ),
                              (<ConfirmationWebSave />))}
                        </>
                      ) : (
                        <>
                          {activeProcessingFeature ===
                          currentFeatureEnum.captureWebPage ? (
                            <CaptureGoogleSearch />
                          ) : (
                            <div className=" pl-[5px]">
                              {currentFeatureEnum.captureGoogleSearch ? (
                                <CaptureGoogleSearch />
                              ) : (
                                <ConfirmationWebSave />
                              )}
                            </div>
                          )}
                          <NotebookSetting
                            handleReset={() => {}}
                            currentFeature={
                              currentFeatureEnum.captureGoogleSearch
                            }
                          />
                          <MsTeamSearchCard />
                        </>
                      )}
                    </>
                  ))}
              </>
            )}
          </>
        )}
      </CustomTabPanel>
      <CustomTabPanel value={value} index={1}>
        <div className="flex flex-col items-center mt-6">
          {/* <NotebookProvider> */}
          {webActivityTimeScreen ? (
            <RecordWebActivityConfirmation
              setWebActivityTimeScreen={setWebActivityTimeScreen}
            />
          ) : (
            <>
              {stopRecordingButtonClicked ? (
                <WebActivitySaving />
              ) : (
                <>
                  {(isRecording === RecordingType.recording ||
                    isRecording === RecordingType.recordedSaving) && (
                    <>
                      <ItemList />
                      <NotebookSetting
                        handleReset={() => {}}
                        currentFeature={currentFeatureEnum.recordWebActivity}
                      />
                      <RecordWebActivitySavingTo />
                    </>
                  )}
                  {isRecording === RecordingType.idle && (
                    // <NotebookSetting
                    //   handleReset={() => {}}
                    //   currentFeature={currentFeatureEnum.recordWebActivity}
                    // />
                    <RecordWebActivityHome />
                  )}
                  {isRecording === RecordingType.recorded && (
                    // <NotebookSetting currentFeature={currentFeature} />
                    <WebActivitySaved />
                  )}
                </>
              )}
              {/* </NotebookProvider> */}
            </>
          )}
        </div>
      </CustomTabPanel>
    </div>
  );
}
