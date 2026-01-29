import isOnline from 'is-online';
import React, { useEffect, useState } from 'react';
import '../../Popup/index.css';
import New_Login from '../New_Login';
import NoNetwork from './Common/NoNetwork';
import Login from './Login';
import Tab from './Tabs';
import { loginAPiRequest } from './Utils/ApiRequests';
import { NotebookProvider } from './Utils/ContextStore';

// Define interface for user details state
interface State {
  accessToken: string;
  nameOfUser: string;
  emailOfUser: string;
  picture: string | null;
  sub: string;
  provider: string;
}

const Popup = () => {
  // State variables
  const [sbmtClicked, setSbmtClicked] = useState('');
  const [currentPageUrl, setCurrentPageUrl] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [isInternet, setIsInternet] = useState(true);
  const [userDetails, setUserDetails] = useState<State>({
    accessToken: '',
    nameOfUser: '',
    emailOfUser: '',
    picture: '',
    sub: '',
    provider: '',
  });

  // Effect to check internet connectivity and local storage states
  const checkLocalStates = async () => {
    const internet = await isOnline();
    setIsInternet(internet);
    if (internet) {
      const token = await chrome.storage.local.get('accessToken');
      console.log('acess token is ', token);
      const loadingScreen = await chrome.storage.local.get('loginLoading');
      setLoginLoading(loadingScreen.loginLoading || !token.accessToken);

      const checkinstance = await chrome.storage.local.get('instanceId');
      console.log('instance is set', checkinstance);
      if (checkinstance && !token.accessToken && sbmtClicked) {
        await chrome.runtime.sendMessage({ command: 'checkAcessToken' });
        await chrome.storage.local.set({ loginLoading: true });
        // window.close();
      }
    } else {
      await chrome.runtime.sendMessage({ command: 'setNetworkIcon' });
    }
  };

  // Run `checkLocalStates` and fetch active tab details on mount
  useEffect(() => {
    checkLocalStates();
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs.length > 0) {
        const activeTab = tabs[0];
        if (activeTab.url) setCurrentPageUrl(activeTab.url);
      } else {
        console.error('No active tab found.');
      }
    });

    chrome.storage.local.get('isAuthenticated').then((data) => {
      setIsAuthenticated(data.isAuthenticated || false);
    });
  }, [sbmtClicked]);

  const handleViewHistory = async () => {
    // await getWebpageHistory();
  };

  // Effect to handle user authentication based on `userDetails` changes
  useEffect(() => {
    const authenticateUser = async () => {
      // await chrome.storage.local.set({ saveButtonState: 'Save' });
      if (
        userDetails.accessToken &&
        userDetails.emailOfUser &&
        userDetails.sub &&
        userDetails.nameOfUser
      ) {
        try {
          const data = await loginAPiRequest(
            userDetails.emailOfUser,
            userDetails.nameOfUser,
            userDetails.sub,
            userDetails.provider
          );

          if (data === 'Login failed') {
            setIsAuthenticated(false);
            await chrome.storage.local.set({
              accessToken: '',
              isAuthenticated: false,
            });
            alert('Login failed!');
          } else {
            setIsAuthenticated(true);
            await chrome.storage.local.set({
              accessToken: data.data.accessToken,
              isAuthenticated: true,
            });
          }
        } catch (error) {
          console.error('Error during authentication:', error);
        }
      }
    };

    authenticateUser();
  }, [userDetails]);

  // Listen for messages from the background script
  useEffect(() => {
    const listener = async (message: any) => {
      if (message.command === 'setLoginLoading') {
        checkLocalStates();
        chrome.storage.local.get('isAuthenticated').then((data) => {
          setIsAuthenticated(data.isAuthenticated || false);
        });
      }
    };

    chrome.runtime.onMessage.addListener(listener);
    return () => chrome.runtime.onMessage.removeListener(listener);
  }, [sbmtClicked]);

  // Render the component
  return (
    <NotebookProvider>
      <div className="font-Roboto bg-background-primary p-4 flex items-center flex-col w-full">
        {loginLoading ? (
          <New_Login setSbmtClicked={setSbmtClicked} />
        ) : // <Logging_screen />

        !isInternet ? (
          <NoNetwork />
        ) : !isAuthenticated ? (
          <Login setState={setUserDetails} />
        ) : (
          // <New_Login />
          <Tab currentPageUrl={currentPageUrl} />
        )}
      </div>
    </NotebookProvider>
  );
};

export default Popup;
