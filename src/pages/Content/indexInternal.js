import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import MSTeamsSaveNotification from '../Popup/Components/Common/MSTeamsSaveNotification';
import {
  NotebookProvider,
  useNotebookContext,
} from '../Popup/Components/Utils/ContextStore';
import MsFloatIcon from './components/MsFloatIcon';

// import { NotebookProvider } from '../Popup/Components/Utils/ContextStore';
import {
  ContentProvider,
  useContentContext,
} from './Utils/ContentContextStore';
console.log('internallllllllllll');

const MainApp = () => {
  const [showFloatIcon, setShowFloatIcon] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [showSave, setShowSave] = useState(false);
  const { setFloatIconClicked, setShowCheckboxes, setShowNewComponent } =
    useContentContext();
  const { setErrorScreen } = useNotebookContext();
  const [showFileList, setShowFileList] = useState(false);
  const fileListRef = useRef();

  useEffect(() => {
    chrome.runtime.onMessage.addListener(async (message) => {
      if (message.command === 'removeMsButton') {
        console.log('command reccccccc');
        setShowFloatIcon(false);
      }
    });
    console.log('useEffect called', showFloatIcon);
    const getLocalStates = async () => {
      const { MsToggle } = await chrome.storage.local.get('MsToggle');
      setShowFloatIcon(MsToggle);
      const processingFeature = await chrome.storage.local.get(
        'activeProcessingFeature'
      );
      console.log('processingFeature--------', processingFeature);
      if (
        processingFeature.activeProcessingFeature === 'Capture Google search' ||
        processingFeature.activeProcessingFeature === 'Capture web page'
      ) {
        await chrome.storage.local.set({
          MsToggle: false,
        });
        await chrome.storage.local.set({
          isVisible: false,
        });
        console.log(
          "processingFeature.processingFeature === 'Capture Google Search'"
        );
        setShowFloatIcon(false);
      }
    };
    getLocalStates();
  }, []);

  const handleReset = () => {
    console.log('hadlereset called');
    setShowFileList(false);
    setFloatIconClicked(false);
    setIsHovered(false);
    setShowCheckboxes(false);
    setShowNewComponent(false);
    // setIsVisible(false);
  };

  useEffect(() => {
    const handleClickOutside = async (event) => {
      if (fileListRef.current && fileListRef.current.contains(event.target)) {
        const saveBtn = document.querySelector('#save-button');
        const cancelBtn = document.querySelector('#cancel-button');

        if (saveBtn) {
          saveBtn.addEventListener('click', async () => {
            setTimeout(async () => {
              const saveButtonState = await chrome.storage.local.get(
                'saveButtonState'
              );
              console.log('saaaaaaaaaaa', saveButtonState);
            }, 2000);
            setFloatIconClicked(false);
            setTimeout(async () => {
              const saveButtonState = await chrome.storage.local.get(
                'saveButtonState'
              );
              const data1 = await chrome.storage.local.get('selectedFileIds');
              if (data1.selectedFileIds.length === 0) {
                await chrome.storage.local.set({ saveButtonState: 'Save' });
                setShowSave(false);
                // setErrorScreen('No files selected');
                return;
              } else {
                console.log('saaaaaaaaaaa1', saveButtonState);
              }
            }, 6000);
          });
        }
        const cancelMS = document.querySelector('#ms-crossIcon');
        if (cancelMS) {
          cancelMS.addEventListener('click', () => {
            handleReset();
            setShowSave(false);
          });
        }
        if (cancelBtn) {
          cancelBtn.addEventListener('click', () => {
            handleReset();
            setShowSave(false);
          });
        }
        return;
      }

      const isInsideMuiElement = event.target.closest(
        '.MuiPopover-root, .MuiMenu-root, .MuiModal-root'
      );

      if (!isInsideMuiElement) {
        handleReset();
      }
    };

    document.addEventListener('mouseup', handleClickOutside);
    return () => {
      document.removeEventListener('mouseup', handleClickOutside);
    };
  }, [fileListRef]);

  chrome.runtime.onMessage.addListener(async (message) => {
    if (message.command === 'MsToggleOn') {
      const { MsToggle } = await chrome.storage.local.get('MsToggle');
      setShowFloatIcon(MsToggle);
      console.log('hello-----------toggle');
    } else if (message.command === 'closeInternalFiles') {
      handleReset();
      setShowSave(false);
    }
  });

  useEffect(() => {
    const cancelMS = document.querySelector('#ms-crossIcon');
    console.log('cancelM/s', cancelMS);
    setFloatIconClicked(false);
    if (cancelMS) {
      cancelMS.addEventListener('click', async () => {
        handleReset();
        setShowSave(false);
      });
    }
  }, [showSave]);

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.command === 'saveInternLFilesDone') {
      console.log('sher', message.data);

      setShowSave(true);
      setFloatIconClicked(false);
      setTimeout(async () => {
        setShowSave(false);
        setShowFloatIcon(true);
        setShowFileList(false);
        setFloatIconClicked(false); // Reset float icon state
        setShowCheckboxes(false); // Hide checkboxes
        setShowNewComponent(false);

        // Clear selected checkboxes from local storage
        await chrome.storage.local.set({
          saveButtonState: 'Save',
          selectedFileIds: [], // Uncheck checkboxes
        });
        handleReset();
      }, 4000);
    }
  });

  return (
    <>
      {showSave ? (
        <MSTeamsSaveNotification />
      ) : (
        showFloatIcon && (
          <div ref={fileListRef}>
            <MsFloatIcon
              showFileList={showFileList}
              setShowFileList={setShowFileList}
              isHovered={isHovered}
              setIsHovered={setIsHovered}
              handleReset={handleReset}
            />
          </div>
        )
      )}
    </>
  );
};

const App = () => {
  return (
    // <ReactShadowRoot>
    <ContentProvider>
      <NotebookProvider>
        <MainApp />
      </NotebookProvider>
    </ContentProvider>
    // </ReactShadowRoot>
  );
};

// DOM manipulation to append the component to the body
const auxeeComponents = document.createElement('div');
auxeeComponents.setAttribute('id', 'auxeeSection');
auxeeComponents.style.zIndex = '999';
auxeeComponents.style.position = 'fixed';
auxeeComponents.style.right = '0px';
auxeeComponents.style.top = '0px';

document.body.style.position = 'relative';
auxeeComponents.style.display = 'block';
if (document.URL.includes('https://www.google.com/search')) {
  document.body.appendChild(auxeeComponents);

  // Creating the React root
  const root = createRoot(auxeeComponents);
  root.render(<App />);
}
