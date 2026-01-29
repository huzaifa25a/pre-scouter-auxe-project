import React, { createContext, useContext, useState } from 'react';

interface SelectedNotebook {
  label: string;
  cardName: string | '';
  pageId: string;
  cardId: string | null;
}

export enum currentFeatureEnum {
  none = 'none', // this is only for activeProcessingFeature, when there is nothing in processing or task is completed extension will behave normal
  recordWebActivity = 'Record web activity',
  captureGoogleSearch = 'Capture Google search',
  chromeTabs = 'Chrome Tabs',
  captureWebPage = 'Capture web page',
  internalFiles = 'internalFiles',
}
interface NotebookContextProps {
  selectedNotebooks: SelectedNotebook[];
  setSelectedNotebooks: React.Dispatch<
    React.SetStateAction<SelectedNotebook[]>
  >;
  captureLinked: boolean;
  setCaptureLinked: React.Dispatch<React.SetStateAction<boolean>>;
  adjustClicked: boolean;
  setAdjustClicked: React.Dispatch<React.SetStateAction<boolean>>;
  cancelClicked: boolean;
  setCancelClicked: React.Dispatch<React.SetStateAction<boolean>>;
  saveClicked: string;
  setSaveClicked: React.Dispatch<React.SetStateAction<string>>;
  currentPageUrl: string;
  setCurrentPageUrl: React.Dispatch<React.SetStateAction<string>>;
  activeProcessingFeature: currentFeatureEnum;
  setActiveProcessingFeature: React.Dispatch<
    React.SetStateAction<currentFeatureEnum>
  >;
  currentFeature: currentFeatureEnum;
  setCurrentFeature: React.Dispatch<React.SetStateAction<currentFeatureEnum>>;
  isRecording: string;
  setIsRecording: React.Dispatch<React.SetStateAction<RecordingType>>;
  recordingStopped: boolean;
  setIsRecodingStopped: React.Dispatch<React.SetStateAction<boolean>>;
  stopRecordingButtonClicked: boolean;
  setStopRecordingButtonClicked: React.Dispatch<React.SetStateAction<boolean>>;
  errorScreen: boolean | string;
  setErrorScreen: React.Dispatch<React.SetStateAction<boolean | string>>;
  linkedUrlError: boolean | string;
  setLinkedUrlError: React.Dispatch<React.SetStateAction<boolean | string>>;
  popupHeightFull: PopupHeightFullType;
  setpopupHeightFull: React.Dispatch<React.SetStateAction<PopupHeightFullType>>;
  progressBar: number;
  setProgressBar: React.Dispatch<React.SetStateAction<number>>;
  capturedWebPageInfo: chrome.tabs.Tab | undefined;
  setCapturedWebPageInfo: React.Dispatch<
    React.SetStateAction<chrome.tabs.Tab | undefined>
  >;
  showNotifyWeb: boolean;
  setShowNotifyWeb: React.Dispatch<React.SetStateAction<boolean>>;
  showNotifyGsearch: boolean;
  setShowNotifyGsearch: React.Dispatch<React.SetStateAction<boolean>>;
}

export enum RecordingType {
  idle = 'idle',
  recording = 'recording',
  recordedSaving = 'recordedSaving',
  recorded = 'recorded',
}

export enum PopupHeightFullType {
  full = 'full',
  normal = 'normal',
  small = 'small',
}
const NotebookContext = createContext<NotebookContextProps | undefined>(
  undefined
);

export const NotebookProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [errorScreen, setErrorScreen] = useState<boolean | string>(false);
  const [popupHeightFull, setpopupHeightFull] = useState<PopupHeightFullType>(
    PopupHeightFullType.normal
  );
  const [currentFeature, setCurrentFeature] =
    React.useState<currentFeatureEnum>(currentFeatureEnum.none);
  const [captureLinked, setCaptureLinked] = useState<boolean>(false);
  const [linkedUrlError, setLinkedUrlError] = useState<boolean | string>(false);
  const [activeProcessingFeature, setActiveProcessingFeature] =
    useState<currentFeatureEnum>(currentFeatureEnum.none);
  const [selectedNotebooks, setSelectedNotebooks] = useState<any[]>([0]);
  const [adjustClicked, setAdjustClicked] = useState(false);
  const [cancelClicked, setCancelClicked] = useState(false);
  const [capturedWebPageInfo, setCapturedWebPageInfo] = useState<
    chrome.tabs.Tab | undefined
  >();
  const [saveClicked, setSaveClicked] = useState<string>('Saving');
  const [currentPageUrl, setCurrentPageUrl] = useState('');
  const [stopRecordingButtonClicked, setStopRecordingButtonClicked] =
    useState<boolean>(false);

  const [isRecording, setIsRecording] = useState<RecordingType>(
    RecordingType.idle
  );
  const [progressBar, setProgressBar] = React.useState(0);
  const [showNotifyWeb, setShowNotifyWeb] = useState<boolean>(false);
  const [showNotifyGsearch, setShowNotifyGsearch] = useState<boolean>(false);
  const [recordingStopped, setIsRecodingStopped] = useState(false);
  return (
    <NotebookContext.Provider
      value={{
        selectedNotebooks,
        setSelectedNotebooks,
        adjustClicked,
        setAdjustClicked,
        cancelClicked,
        setCancelClicked,
        saveClicked,
        setSaveClicked,
        currentPageUrl,
        setCurrentPageUrl,
        activeProcessingFeature,
        setActiveProcessingFeature,
        currentFeature,
        setCurrentFeature,
        isRecording,
        setIsRecording,
        recordingStopped,
        setIsRecodingStopped,
        stopRecordingButtonClicked,
        setStopRecordingButtonClicked,
        errorScreen,
        setErrorScreen,
        linkedUrlError,
        setLinkedUrlError,
        popupHeightFull,
        setpopupHeightFull,
        progressBar,
        setProgressBar,
        captureLinked,
        setCaptureLinked,
        capturedWebPageInfo,
        setCapturedWebPageInfo,
        showNotifyWeb,
        setShowNotifyWeb,
        showNotifyGsearch,
        setShowNotifyGsearch,
      }}
    >
      {children}
    </NotebookContext.Provider>
  );
};

export const useNotebookContext = () => {
  const context = useContext(NotebookContext);
  if (!context) {
    throw new Error(
      'useNotebookContext must be used within a NotebookProvider'
    );
  }
  return context;
};
