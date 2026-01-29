import { instances } from '../env';
import {
  fetchAllUrls,
  saveGoogleSearchResultsRequest,
  saveInternalFiles,
  saveRecordWebActivityRequest,
  saveScrapedPageToNotebookRequest,
} from './backgroundApiRequests';
import { extractDomain, removeUnwantedUrls } from './utils';

const org = await chrome.storage.local.get('organization');
const orgKey = org.organization as keyof typeof instances;
let FRONTEND_HOST = instances[orgKey]?.FRONTEND_HOST;

setTimeout(() => {
  chrome.cookies.getAll({ domain: `${FRONTEND_HOST}` }, function (cookies) {
    console.log('cookies', cookies);
    cookies.forEach((cookie) => {
      console.log('cookie=>', cookie);
      // console.log(Cookie: ${ cookie.name } = ${ cookie.value });
    });
  });
}, 3000);
export enum Reason {
  TESTING = 'TESTING',
  AUDIO_PLAYBACK = 'AUDIO_PLAYBACK',
  IFRAME_SCRIPTING = 'IFRAME_SCRIPTING',
  DOM_SCRAPING = 'DOM_SCRAPING',
  BLOBS = 'BLOBS',
  DOM_PARSER = 'DOM_PARSER',
  USER_MEDIA = 'USER_MEDIA',
  DISPLAY_MEDIA = 'DISPLAY_MEDIA',
  WEB_RTC = 'WEB_RTC',
  CLIPBOARD = 'CLIPBOARD',
  LOCAL_STORAGE = 'LOCAL_STORAGE',
  WORKERS = 'WORKERS',
  BATTERY_STATUS = 'BATTERY_STATUS',
  MATCH_MEDIA = 'MATCH_MEDIA',
  GEOLOCATION = 'GEOLOCATION',
}

// Open/close Auxee tab for authentication
let auxeeTab: chrome.tabs.Tab;
let currentTabBeforeLogin: chrome.tabs.Tab;

export interface CreateParameters {
  reasons: Reason[];
  url: string;
  justification: string;
}

async function createOffscreen(): Promise<void> {
  try {
    console.log('0000000');
    chrome.offscreen.createDocument({
      url: 'offscreen.html',
      reasons: ['BLOBS'],
      justification: 'keep service worker running',
    } as CreateParameters);
  } catch (error) {
    console.error('Error creating offscreen document:', error);
  }
}

self.onmessage = (e: MessageEvent) => {
  // console.log(e);
};

chrome.tabs.onActivated.addListener(function (info) {
  try {
    let tabId = info.tabId;
    let windowId = info.windowId;
    chrome.tabs.get(tabId, async (tab) => {
      try {
        console.log(tab);
        if (tab.id && tab.url?.includes('https://www.google.com/search')) {
          chrome.tabs.sendMessage(tab.id, { command: 'saveSearchQuery' });
        }
      } catch (error) {
        console.error('Error in onActivated event listener:', error);
      }
    });
  } catch (error) {
    console.error('Error in onActivated listener:', error);
  }
});

chrome.tabs.onUpdated.addListener((info) => {
  try {
    chrome.tabs.get(info, async (tab) => {
      try {
        if (tab.id && tab.url?.includes('https://www.google.com/search')) {
          chrome.tabs.sendMessage(tab.id, { command: 'saveSearchQuery' });
        }
      } catch (error) {
        console.error('Error in onUpdated event listener:', error);
      }
    });
  } catch (error) {
    console.error('Error in onUpdated listener:', error);
  }
});

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.command === 'gotInstance') {
    console.log('Received gotInstance command!');

    const org = await chrome.storage.local.get('organization');
    const orgKey = org.organization as keyof typeof instances;
    let FRONTEND_HOST = instances[orgKey]?.FRONTEND_HOST;
    if (FRONTEND_HOST) {
      const existingTabs = await chrome.tabs.query({ url: `${FRONTEND_HOST}*` });
      if (existingTabs.length > 0) {
        // Redirect to the existing tab
        chrome.tabs.update(existingTabs[0].id!, { active: true });
      } else {
        // Open a new tab
        chrome.tabs.create({ url: FRONTEND_HOST });
      }
    }
    console.log({ FRONTEND_HOST });
    chrome.runtime.setUninstallURL(`${FRONTEND_HOST}uninstallExtension`);
  }
});

chrome.runtime.onInstalled.addListener(async (details) => {
  try {
    // const org = await chrome.storage.local.get('organization');
    // const orgKey = org.organization as keyof typeof instances;
    // let FRONTEND_HOST = instances[orgKey]?.FRONTEND_HOST;
    // console.log({ FRONTEND_HOST });
    if (details.reason === chrome.runtime.OnInstalledReason.INSTALL) {
      chrome.runtime.setUninstallURL(`${FRONTEND_HOST}uninstallExtension`);

      // Run only once on installation
      await chrome.storage.local.set({ extensionInstalled: true });

      createOffscreen();

      // Clean storage except for allowed keys
      const allKeys = Object.keys(await chrome.storage.local.get());
      for (const key of allKeys) {
        if (
          // key !== 'isAuthenticated' &&
          // key !== 'accessToken' &&
          key !== 'selectedNotebooks'
        ) {
          await chrome.storage.local.remove(key);
        }
      }
    }
  } catch (error) {
    console.error('Error in onInstalled listener:', error);
  }
});

let gSearchActiveTabDetails: any;
let googleSearchQuery: string;
chrome.runtime.onMessage.addListener(
  async (message: any, sender, sendResponse) => {
    try {
      console.log(message.command);
      if (message.command === 'saveScrapedPageToNotebookRequest') {
        message.data.activeTab.requiredCredentials =
          message.data.requiredCredentials;
        console.log('========> hello');
        let localNotebook = await chrome.storage.local.get([
          `selectedNotebooks_Capture web page`,
        ]);
        console.log('9999999999999999999999', localNotebook);
        localNotebook = localNotebook[
          `selectedNotebooks_Capture web page`
        ].filter((notebook: { pageId: string }) => notebook.pageId !== '');
        const response = await saveScrapedPageToNotebookRequest(
          message.data.data,
          message.data.activeTab,
          localNotebook,
          message.data.requiredCredentials,
          message.data.imageUrl,
          undefined
        );
        if (response.message === 'failed') {
          try {
            await chrome.runtime.sendMessage({
              command: 'updateWebPageSavedStatesError',
              response: response,
            });
          } catch (error) {
            console.error(
              'Error sending updateWebPageSavedStatesError message:',
              error
            );
          }
          await chrome.storage.local.set({ saveButtonState: 'Error' });
          return;
        } else if (response.message === 'A request is already in progress') {
          return;
        } else if (response.message === 'success') {
          chrome.action.openPopup();
          await chrome.storage.local.set({ saveButtonState: 'Saved' });
          try {
            await chrome.runtime.sendMessage({
              command: 'updateWebPageSavedStates',
              response: response,
            });
          } catch (error) {
            console.error(
              'Error sending updateWebPageSavedStates message:',
              error
            );
          }
          await chrome.storage.local.set({ ProgressBar: 100 });
          const ProgressBar = await chrome.storage.local.get('ProgressBar');
          const localNotebooks = await chrome.storage.local.get([
            'selectedNotebooks_Capture web page',
          ]);
          console.log('localNotebooks are==>', localNotebooks);
          console.log('ProgressBar', ProgressBar);
          setTimeout(async () => {
            await chrome.storage.local.set({ saveButtonState: 'Save' });
          }, 3000);

          const responseNotebooks = [];

          for (let index = 0; index < response.res.data.length; index++) {
            let notebook = {
              cardId: response.res.data[index]._id,
              pageId: response.res.data[index].pageId,
              label: message.data.selectedNotebooks[index].label,
            };
            responseNotebooks.push(notebook);
          }

          console.log('responseNotebooks===>', responseNotebooks);
          await chrome.storage.local.set({
            [`selectedNotebooks_Capture web page`]: responseNotebooks,
          });
        }
        console.log('response.res', response.res.data[0]);
        console.log(
          'message.data.selectedNotebooks',
          message.data.selectedNotebooks
        );

        console.log(
          'web done2=========================================================================='
        );

        console.log(
          '000000',
          await chrome.storage.local.get([`selectedNotebooks_Capture web page`])
        );
      } else if (message.command === 'gsearchScrapStart') {
        await chrome.storage.local.set({ ProgressBar: 10 });
        gSearchActiveTabDetails = message.gSearchActiveTabDetails;
        googleSearchQuery = message.googleSearchQuery;
        console.log('88888', googleSearchQuery);

        console.log(
          '99999',
          gSearchActiveTabDetails.title.replace(' - Google Search', '').trim()
        );
        const UpdatedGsearchQuery = gSearchActiveTabDetails.title
          .replace(' - Google Search', '')
          .trim();
        await chrome.storage.local.set({
          UpdatedGsearchQuery: UpdatedGsearchQuery,
        });

        const newUrl = `${gSearchActiveTabDetails.url}&num=100`;

        // Update the current tab to the new URL
        chrome.tabs.update(gSearchActiveTabDetails.id, { url: newUrl });
        console.log('tabId here is ', gSearchActiveTabDetails.id);
        const { cancelClicked } = await chrome.storage.local.get(
          'cancelClicked'
        );
        console.log('cancelClicked out-->', cancelClicked);
        if (!cancelClicked) {
          setTimeout(() => {
            sendMessageToGoogleSearchResult(
              'gsearchScrap',
              gSearchActiveTabDetails.id
            );
          }, 2500);
        }
      } else if (message.command === 'gSearchScrap_Done') {
        const { cancelClicked } = await chrome.storage.local.get(
          'cancelClicked'
        );
        console.log('cancelClicked out-->', cancelClicked);
        console.log('here is the message');
        if (!cancelClicked) {
          gsearchSuccessHandler(message.extractedData, googleSearchQuery);
        }
      } else if (message.command === 'gSearchScrap_Again') {
        await new Promise((resolve) =>
          setTimeout(async () => {
            console.log('here scrap again');
            const { cancelClicked } = await chrome.storage.local.get(
              'cancelClicked'
            );
            console.log('cancelClicked out-->', cancelClicked);
            if (!cancelClicked) {
              resolve(
                sendMessageToGoogleSearchResult(
                  'gsearchScrapAgain',
                  gSearchActiveTabDetails.id
                )
              );
            }
          }, 5000)
        );
      } else if (message.command === 'StartWebRecordingScrap') {
        recordWebActivityTimer();
        const data = await chrome.storage.local.get('WebActivityScrappedData');
        console.log('-=-=-=-=-', data);
        let trackedTabs = data.WebActivityScrappedData;
        console.log('trackedTabs', trackedTabs);

        setupTabEventListeners();
      } else if (message.command === 'processURL') {
        const currentUrl = message.url;
        const originFirstImageUrl = message.firstImageSrc;
        console.log('originFirstImageUrl', originFirstImageUrl);
        let { filteredUrls, pdfDocUrls } = await removeUnwantedUrls(
          message.urls,
          message.currentTab.url
        );
        console.log('PDF and DOC URLs:', pdfDocUrls);
        let activeUrlFormattedInnerText = message.activeUrlFormattedInnerText;
        const activeTabDetails = await message.currentTab;

        // Debugging: Log activeTabDetails before storing
        console.log('Storing activeTabDetails:', activeTabDetails);

        // Ensure it's being properly stored
        chrome.storage.local.set({ activeTabDetails }, async () => {
          if (chrome.runtime.lastError) {
            console.error(
              'Error saving active tab details:',
              chrome.runtime.lastError
            );
          } else {
            console.log('Active tab details stored successfully!');
          }
        });

        // Verify the data was saved
        const details = await chrome.storage.local.get('activeTabDetails');
        console.log("ghjkl;'", details);

        console.log('urllllll of the page', activeTabDetails);
        await processUrls(filteredUrls, message.currentTab.id, 'webPage');
        chrome.runtime.onMessage.addListener(
          async (message: any, sender, sendResponse) => {
            if (message.command === 'scrapHtmlDone') {
              const { ProgressBar } = await chrome.storage.local.get(
                'ProgressBar'
              );
              console.log('progress bar value', ProgressBar);
              if (ProgressBar < 80) {
                await chrome.storage.local.set({ ProgressBar: 80 });
                console.log('ProgressBar', ProgressBar);
              }

              const { failedLinkedUrls } = await chrome.storage.local.get(
                'failedLinkedUrls'
              );
              console.log('failedLinkedUrls Web page:->', failedLinkedUrls);
              console.log(message.data);
              console.log('scrapedContents:->', message.data);
              const localNotebooks = await chrome.storage.local.get([
                `selectedNotebooks_Capture web page`,
              ]);
              const selectedNotebooks =
                localNotebooks[`selectedNotebooks_Capture web page`];
              const notebooks = selectedNotebooks.map(
                (items: { cardId: any; pageId: any; label: string }) => ({
                  cardId: items.cardId,
                  pageId: items.pageId,
                })
              );
              // console.log("active tab title",activeTabDetails.title)
              console.log('Stored Notebooks:', notebooks);
              const { activeTabDetails } = await chrome.storage.local.get(
                'activeTabDetails'
              );
              console.log('detailsofwebpage', activeTabDetails);
              console.log('active tab details here ', activeTabDetails);
              console.log(
                'activeUrlFormattedInnerText',
                activeUrlFormattedInnerText
              );
              // const activelink = activeTabDetails.url;
              const { formattedText } = await chrome.storage.local.get('formattedText')
              console.log("activeUrlFormattedInnerText1=====>", formattedText)
              const linkedUrlsData = {
                pageTitle: activeTabDetails.title,
                pageUrl: activeTabDetails.url,
                type: 'WEB_PAGE_SCRAPING',
                requiredCredentials: message.requiredCredentials,
                capturedLinkedContent: true,
                pageName: extractDomain(activeTabDetails.url) || '',
                pageCards: notebooks.filter(
                  (notebook: { pageId: string }) => notebook.pageId !== ''
                ),
                scrappedContent: formattedText,
                searchParameters: {},
                faviconUrl: activeTabDetails.favIconUrl,
                location: '',
                linkedUrls: message.data,
                imageUrl: originFirstImageUrl,
              };

              console.log('=================================================');
              console.log(notebooks, linkedUrlsData);
              const progreValue = await chrome.storage.local.get('ProgressBar');
              console.log('progressvalue', progreValue.ProgressBar);
              if (progreValue.ProgressBar < 95) {
                await chrome.storage.local.set({ ProgressBar: 95 });
              }

              const response = await saveScrapedPageToNotebookRequest(
                undefined,
                '',
                '',
                undefined,
                undefined,
                linkedUrlsData
              );

              if (response.message === 'success') {
                console.log('response.res', response.res);
                console.log('response.res', response.res.data);
                await chrome.storage.local.set({ saveButtonState: 'Saved' });
                setTimeout(async () => {
                  await chrome.storage.local.set({ saveButtonState: 'Save' });
                }, 3000);
                await chrome.storage.local.set({ ProgressBar: 100 });
                console.log(
                  'web done =========================================================================='
                );
                const ProgressBar = await chrome.storage.local.get(
                  'ProgressBar'
                );
                console.log('ProgressBar', ProgressBar);
                chrome.runtime
                  .sendMessage({ command: 'extract_linked_URLs_done' })
                  .catch((err) => {
                    console.log('extract_linked_URLs_done - crawler =>', err);
                  });
                // await chrome.storage.local.set({ ProgressBar: 100 });
                let notebook = [
                  {
                    cardId: response.res.data[0]._id,
                    pageId: response.res.data[0].pageId,
                    label: selectedNotebooks[0].label,
                  },
                ];

                console.log(
                  await chrome.storage.local.get([
                    `selectedNotebooks_Capture web page`,
                  ])
                );

                await chrome.storage.local.set({ saveButtonState: 'Saved' });
                await chrome.action.openPopup();
                await chrome.storage.local.set({ ProgressBar: 100 });
                await chrome.storage.local.set({ saveButtonState: 'Saved' });
              } else if (
                response.message === 'A request is already in progress'
              ) {
                console.log(
                  'A request is already in progress! Canceling this!'
                );
              } else {
                chrome.runtime
                  .sendMessage({ command: 'extract_linked_URLs_done_error' })
                  .catch((err) => {
                    console.log(
                      'extract_linked_URLs_done_error - crawler =>',
                      err
                    );
                  });
                await chrome.storage.local.set({ saveButtonState: 'Error' });
              }
            }
          }
        );
      } else if (message.command === 'setRecordingIcon') {
        chrome.action.setIcon(
          {
            path: chrome.runtime.getURL('./../../img/image.png'),
          },
          () => {
            if (chrome.runtime.lastError) {
              console.error(chrome.runtime.lastError.message);
            }
          }
        );
      } else if (message.command === 'removeRecordingIcon') {
        chrome.action.setIcon(
          {
            path: chrome.runtime.getURL('./../../img/icon-128.png'),
          },
          () => {
            if (chrome.runtime.lastError) {
              console.error(chrome.runtime.lastError.message);
            }
          }
        );
      } else if (message.command === 'setNetworkIcon') {
        chrome.action.setIcon(
          {
            path: chrome.runtime.getURL('./../../img/noNetwork.png'),
          },
          () => {
            if (chrome.runtime.lastError) {
              console.error(chrome.runtime.lastError.message);
            }
          }
        );
      } else if (message.command === 'saveRecordedWebActivity') {
        await chrome.runtime.sendMessage({ command: 'removeRecordingIcon' });
        const localData = await chrome.storage.local.get([
          `selectedNotebooks_Record web activity`,
        ]);
        const storedNotebooks =
          localData['selectedNotebooks_Record web activity'];
        const notebook = storedNotebooks;
        const { WebActivityScrappedData } = await chrome.storage.local.get(
          'WebActivityScrappedData'
        );
        await chrome.storage.local.set({ ProgressBar: 30 });
        if (!WebActivityScrappedData || WebActivityScrappedData.length === 0) {
          await chrome.storage.local.set({ isRecording: 'idle' });
          await chrome.storage.local.set({ stopRecordingButtonClicked: false });
          await chrome.runtime
            .sendMessage({ command: 'noPagesRecorded' })
            .catch(async (error) => {
              //  console.log(Can't send message, extension's popup is closed!")
            });
          return;
        }
        const data = {
          pages: WebActivityScrappedData,
          pageId: notebook[0].pageId,
          cardId: null,
          cardName: '',
        };
        console.log('data', data);
        const response = await saveRecordWebActivityRequest(data);
        await chrome.storage.local.set({ ProgressBar: 80 });
        if (response.message === 'success') {
          await chrome.storage.local.set({ isRecording: 'idle' });
          chrome.action.setIcon(
            {
              path: chrome.runtime.getURL('./../../img/icon-128.png'),
            },
            () => {
              if (chrome.runtime.lastError) {
                console.error(chrome.runtime.lastError.message);
              }
            }
          );
          await chrome.runtime
            .sendMessage({ command: 'saveRecordedWebActivityDone' })
            .catch(async (error) => {
              //  console.log(Can't send message, extension's popup is closed!")
            });
          let notebookToBeSaved = [
            {
              pageId: notebook[0].pageId,
              cardId: null,
              label: notebook[0].label,
            },
          ];
          await chrome.storage.local.set({
            [`selectedNotebooks_Record web activity`]: notebookToBeSaved,
          });
          await chrome.storage.local.set({ ProgressBar: 100 });

          return;
        } else if (response.message === 'A request is already in progress') {
          console.log('A request is already in progress! Canceling this!');
        } else {
          await chrome.runtime
            .sendMessage({ command: 'saveRecordedWebActivityError' })
            .catch((error) => {
              //  console.log(Can't send message, extension's popup is closed!")
            });
          await chrome.storage.local.set({ isRecording: 'idle' });
          return;
        }
        console.log('WebActivityScrappedData', WebActivityScrappedData);
      } else if (message.command === 'checkAcessToken') {
        // await chrome.storage.local.set({ showLoad: true })
        await chrome.storage.local.set({ ProgressBar: 30 });
        chrome.storage.local.get('isAuthenticated').then(async (data) => {
          console.log('data', data);
          await chrome.storage.local.set({ ProgressBar: 40 });
          const pstatus = await chrome.storage.local.get('ProgressBar');
          console.log('pstatus', pstatus);
          // //console.log('data.isAuthenticated', data.isAuthenticated);
          if (data.isAuthenticated) {
            console.log('data.isAuthenticated', data.isAuthenticated);
          } else {
            const org = await chrome.storage.local.get('organization');
            const orgKey = org.organization as keyof typeof instances;
            let FRONTEND_HOST = instances[orgKey]?.FRONTEND_HOST;
            // setIsAuthenticated(false);
            const url = `${FRONTEND_HOST}home`;
            console.log('url', url);
            await chrome.storage.local.set({ ProgressBar: 70 });
            const pstatus = await chrome.storage.local.get('ProgressBar');
            console.log('pstatus', pstatus);
            // Check if the tab is already open
            const existingTab = await chrome.tabs.query({ url: url });
            console.log('existingTab', existingTab);
            await chrome.storage.local.set({ ProgressBar: 90 });
            const pstatus1 = await chrome.storage.local.get('ProgressBar');
            console.log('pstatus1', pstatus1);
            if (existingTab.length > 0 && existingTab[0].id) {
              chrome.tabs.reload(existingTab[0].id);
              setTimeout(async () => {
                if (existingTab[0].id) {
                  chrome.tabs.sendMessage(existingTab[0].id, {
                    command: 'checkAcessToken',
                  });
                }
              }, 3000);

              console.log('Tab already exists, focusing on it.');
              try {
                await chrome.action.openPopup();
              } catch (error) {
                console.log('error in opening popup->', error);
              }
            } else {
              // Tab is not open, create a new one
              auxeeTab = await chrome.tabs.create({
                url: url,
                pinned: true,
                active: false,
              });
              console.log('New tab created', auxeeTab);
              await chrome.storage.local.set({ ProgressBar: 70 });

              // After 2.5 seconds, send the message to the newly created tab
              setTimeout(async () => {
                if (auxeeTab.id) {
                  await chrome.tabs.sendMessage(auxeeTab.id, {
                    command: 'checkAcessToken',
                  });
                }
              }, 3000);
            }
          }
        });
      } else if (message.command === 'checkAcessTokenFalse') {
        await chrome.storage.local.set({ ProgressBar: 80 });
        if (auxeeTab.id) {
          const tabs = await chrome.tabs.query({
            currentWindow: true,
            active: true,
          });
          currentTabBeforeLogin = tabs[0];
          console.log('currentTabBeforeLogin', currentTabBeforeLogin);
          chrome.tabs.update(auxeeTab.id, { active: true });
          await chrome.storage.local.set({ ProgressBar: 100 });
        }
      } else if (message.command === 'checkAcessTokenTrue') {
        console.log(
          'auxeeTab.id && currentTabBeforeLogin.id',
          auxeeTab?.id,
          '==========\n',
          currentTabBeforeLogin?.id
        );
        if (auxeeTab?.id) {
          await chrome.tabs.remove(auxeeTab.id);
        }
        if (currentTabBeforeLogin && currentTabBeforeLogin?.id) {
          await chrome.tabs.update(currentTabBeforeLogin.id, { active: true });
        }

        await chrome.storage.local.set({ showLoad: true });
        setTimeout(() => {
          chrome.action.openPopup();
        }, 1500);

        await chrome.storage.local.set({ loginLoading: false });
        await chrome.runtime.sendMessage({
          command: 'setLoginLoading',
          data: false,
        });
      } else if (message.command === 'startRecordWebActivityTimer') {
        recordWebActivityTimer();
      } else if (message.command === 'saveInternalFiles') {
        // Disable popup
        chrome.action.setPopup({ popup: '' });

        // Re-enable after 10 minutes
        setTimeout(() => {
          chrome.action.setPopup({ popup: 'popup.html' });
        }, 5000);

        console.log('ooooooooooooooooo', message.data);

        let res7 = await saveInternalFiles(message.data);
        console.log('111111111111', res7);

        if (res7.res && res7.res.data) {
          let data = res7.res.data;

          let notebook = [
            {
              cardId: data._id,
              pageId: data.pageId,
              label: data.name, // Assuming 'name' can be used as a label
            },
          ];

          await chrome.storage.local.set({
            [`selectedNotebooks_internalFiles`]: notebook,
          });

          console.log('Notebook saved:', notebook);
        } else {
          console.error('Error: Invalid response structure', res7);
        }

        chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
          if (tabs.length > 0) {
            chrome.tabs.sendMessage(tabs[0].id!, {
              command: 'saveInternLFilesDone',
              data: res7,
            });
          }
        });
      }
    } catch (error) {
      console.error('Error in onMessage listener:', error);
    }
  }
);

async function sendMessageToGoogleSearchResult(
  message: string,
  tabid: number | undefined
) {
  try {
    let tabId: number | undefined;
    if (!tabId) {
      let GsearchActiveTab = await chrome.storage.local.get('GsearchActiveTab');
      tabId = GsearchActiveTab.GsearchActiveTab;
    } else {
      tabId = tabid;
    }
    const { cancelClicked } = await chrome.storage.local.get('cancelClicked');
    console.log('cancelClicked out-->', cancelClicked);
    if (cancelClicked) {
      console.log('cancelClicked-->', cancelClicked);
      // await chrome.storage.local.set({ cancelClicked: false });
      return;
    } else {
      if (tabId) {
        chrome.tabs
          .sendMessage(tabId, { command: message, tabId: tabId })
          .catch(async (error) => {
            if (error.message.includes('Receiving end does not exist')) {
              try {
                console.log('No tab id!');
                if (tabId) {
                  // await chrome.tabs.reload(tabId);
                  setTimeout(() => {
                    if (tabId)
                      chrome.tabs.sendMessage(tabId, {
                        command: message,
                        tabId: tabId,
                      });
                  }, 3000);
                }
              } catch (err) {
                console.log('error', err);
              }
            }
          });
      }
    }
  } catch (error) {
    console.error('Error sending message to Google Search result:', error);
  }
}
let requestInProcess = false;

async function gsearchSuccessHandler(
  extractedData: any,
  googleSearchQuery: string
) {
  const { cancelClicked } = await chrome.storage.local.get('cancelClicked');
  console.log('cancelClicked out-->', cancelClicked);
  if (!cancelClicked) {
    try {
      const linkedUrls = extractedData
        .slice(1, extractedData.length <= 10 ? 10 : extractedData.length <= 20 ? 20 : 51)
        .map((item: { url: any }) => item.url);
      console.log('linkedUrls===>', linkedUrls);
      let { filteredUrls, pdfDocUrls } = await removeUnwantedUrls(linkedUrls, '');
      console.log('PDF and DOC URLs:1', pdfDocUrls);
      await chrome.storage.local.set({ pdfDocUrls: pdfDocUrls });

      await processUrls(filteredUrls, gSearchActiveTabDetails.id, 'gsearch');
      // getting error here =============================================================
      chrome.runtime.onMessage.addListener(
        async (message: any, sender, sendResponse) => {
          if (message.command === 'scrapHtmlGoogleDone' && !requestInProcess) {
            //interval l undr flag print kra
            console.log('requestInProcess', requestInProcess);
            requestInProcess = true; // Set to true immediately
            console.log('done', requestInProcess);
            const pingInt = setInterval(() => {
              console.log('ping req ', requestInProcess);
            }, 1000);
            try {
              await chrome.storage.local.set({ ProgressBar: 80 });
              const failedLinkedUrls = await chrome.storage.local.get(
                'failedLinkedUrls'
              );
              console.log('failedLinkedUrls', failedLinkedUrls.failedLinkedUrls);
              const localPageIdNotebooks = await chrome.storage.local.get([
                `selectedNotebooks_Capture Google search_pageId`,
              ]);
              console.log('localPageIdNotebooks', localPageIdNotebooks);
              const localNotebooks = await chrome.storage.local.get([
                `selectedNotebooks_Capture Google search`,
              ]);
              console.log('localNotebooks', localNotebooks);


              const pageIdNotebooks = localNotebooks['selectedNotebooks_Capture Google search']?.pageId;
              const pageIdPageIdNotebooks = localPageIdNotebooks['selectedNotebooks_Capture Google search_pageId']?.pageId;
              let selectedNotebooks;

              // if (
              //   pageIdNotebooks && pageIdPageIdNotebooks && pageIdNotebooks === pageIdPageIdNotebooks
              // )
              if (
                localPageIdNotebooks[
                'selectedNotebooks_Capture Google search_pageId'

                ]
              ) {
                console.log("inside the if")
                selectedNotebooks =
                  localPageIdNotebooks[
                  'selectedNotebooks_Capture Google search_pageId'
                  ];

              } else {
                console.log("inside the else")
                selectedNotebooks =
                  localNotebooks['selectedNotebooks_Capture Google search'];
              }
              console.log('selectedNotebooks', selectedNotebooks);

              if (!selectedNotebooks) {
                await chrome.runtime
                  .sendMessage({ command: 'no_notebook_selected' })
                  .catch((error) => {
                    //  console.log("Can't send message, extension's popup is closed!")
                  });
                console.log('inside not selected ');
                await chrome.storage.local.set({ saveButtonState: 'Error' });
                await chrome.storage.local.set({ googleSearchResults: [] });
                await chrome.storage.local.set({ linkedGsearchUrlsData: [] });
                requestInProcess = false; // Reset flag before returning
                return;
              }

              const notebooks = selectedNotebooks.map(
                (items: { cardId: any; pageId: any; label: string }) => ({
                  cardId: '',
                  pageId: items.pageId,
                })
              );
              const googleSearchQuery = getSearchQuery(
                gSearchActiveTabDetails.title
              );
              console.log('Stored Notebooks are:', notebooks);
              const pdfDocUrls = await chrome.storage.local.get('pdfDocUrls');
              console.log('pdfffffff', pdfDocUrls);

              const data = {
                pageTitle: gSearchActiveTabDetails.title,
                pageUrl: gSearchActiveTabDetails.url,
                type: 'GOOGLE_SEARCH_SCRAPPING',
                requiredCredentials: false,
                capturedLinkedContent: true,
                pageName: 'google.com',
                pageCards: notebooks,
                searchParameters: {},
                searchQuery: googleSearchQuery,
                faviconUrl: gSearchActiveTabDetails.favIconUrl,
                location: '',
                linkedUrls: message.data,
                pdfUrls: pdfDocUrls.pdfDocUrls || [],
              };
              console.log('Data to be saved:', data);

              const response = await saveGoogleSearchResultsRequest(data);
              if (response.message === 'success') {
                console.log('one');
                const failedUrlsDetails = {
                  failedUrls: failedLinkedUrls.failedLinkedUrls || [],
                  activeTabDetails: {
                    tabTitle: gSearchActiveTabDetails.title,
                    tabUrl: gSearchActiveTabDetails.url,
                    favIconUrl: gSearchActiveTabDetails.favIconUrl,
                  },
                  selectedNotebooks: selectedNotebooks,
                };
                await chrome.storage.local.set({
                  failedLinkedUrls: failedUrlsDetails,
                });
                console.log('two');

                await chrome.storage.local.set({ saveButtonState: 'Saved' });
                console.log('three');
                setTimeout(async () => {
                  console.log('four');
                  await chrome.storage.local.set({ saveButtonState: 'Save' });
                }, 3000);
                console.log('five');
                await chrome.storage.local.set({ googleSearchResults: [] });
                await chrome.storage.local.set({ linkedGsearchUrlsData: [] });
                const progreValue = await chrome.storage.local.get('ProgressBar');
                console.log('six');
                console.log('progressvalue', progreValue.ProgressBar);
                const saveButtonState = await chrome.storage.local.get(
                  'saveButtonState'
                );
                console.log('saveButtonState', saveButtonState.saveButtonState);
                console.log('response.res', response.res);
                console.log('response.res.data', response.res.data);
                console.log('seven');
                console.log(
                  'google done =========================================================================='
                );
                let notebook = [
                  {
                    cardId: response.res.data[0]._id,
                    pageId: response.res.data[0].pageId,
                    label: selectedNotebooks[0].label,
                  },
                ];

                console.log('eight');
                console.log(
                  await chrome.storage.local.get([
                    `selectedNotebooks_Capture Google search`,
                  ])
                );
                await chrome.storage.local.set({ saveButtonState: 'Saved' });
                console.log('niet');
                await chrome.runtime
                  .sendMessage({
                    command: 'gsearchScrapDone',
                    response: response,
                  })
                  .then(async () => {
                    console.log('this message is sent to gsearchScrapDone');
                  })
                  .catch(async (error) => {
                    console.log(
                      "Can't send message, extension's popup is closed!"
                    );
                  });
                chrome.action.openPopup().then(async () => {
                  await chrome.runtime
                    .sendMessage({
                      command: 'gsearchScrapDone',
                      response: response,
                    })
                    .then(async () => {
                      console.log('this message is sent to gsearchScrapDone1');
                    })
                    .catch(async (error) => {
                      console.log(
                        "Can't send message, extension's popup is closed!"
                      );
                    });

                }).catch(async () => {
                  await chrome.runtime
                    .sendMessage({
                      command: 'gsearchScrapDone',
                      response: response,
                    })
                    .then(async () => {
                      console.log('this message is sent to gsearchScrapDone1');
                    })
                    .catch(async (error) => {
                      console.log(
                        "Can't send message, extension's popup is closed!"
                      );
                    });

                })
                console.log('open Popup 5');
                // setTimeout(async () => {
                await chrome.runtime
                  .sendMessage({
                    command: 'gsearchScrapDone',
                    response: response,
                  })
                  .then(async () => {
                    console.log('this message is sent to gsearchScrapDone1');
                  })
                  .catch(async (error) => {
                    console.log(
                      "Can't send message, extension's popup is closed!"
                    );
                  });
                // }, 300);

                await chrome.storage.local.set({ ProgressBar: 100 });
                console.log('ten');
                await chrome.storage.local.set({ saveButtonState: 'Saved' });
              } else if (
                response.message === 'A request is already in progress'
              ) {
                return;
              } else {
                await chrome.runtime
                  .sendMessage({ command: 'extract_Gsearch_URLs_done_error' })
                  .catch((error) => {
                    //  console.log("Can't send message, extension's popup is closed!")
                  });
                await chrome.storage.local.set({ saveButtonState: 'Error' });
                await chrome.storage.local.set({ googleSearchResults: [] });
                await chrome.storage.local.set({ linkedGsearchUrlsData: [] });
              }
            } catch (error) {
              console.error('Error during the process:', error);
              await chrome.storage.local.set({ googleSearchResults: [] });
              await chrome.storage.local.set({ linkedGsearchUrlsData: [] });
              requestInProcess = false;
            } finally {
              console.log('requestInProcessfinally', requestInProcess);
              console.log('inside finally');
              await chrome.storage.local.set({ ProgressBar: 100 });
              await chrome.storage.local.set({ saveButtonState: 'Saved' });
              // setTimeout(async () => {
              //   await chrome.storage.local.set({ saveButtonState: 'Save' });
              // }, 3000);
              // setTimeout(() => {
              requestInProcess = false;
              clearInterval(pingInt);
            }
          }
        }
      );
    } catch (error) {
      console.error('Error in gsearchSuccessHandler:', error);
    }
  }
}

async function processUrls(urls: string[], tabId: number, type: string) {
  console.log('all urls are:', urls);

  try {
    // todo set interval total % -> 50 and Total Urls  || stop 75

    const updateProgressBar = async (urls: string[]) => {
      const initialProgress = 20;
      const targetProgress = 70;
      const durationPerUrl = 2.1 * 1000; // 2.1 seconds in milliseconds
      const totalUrls = urls.length;
      const progressIncrement = (targetProgress - initialProgress) / totalUrls;

      let currentProgress = initialProgress;

      // Set the interval to update progress
      const intervalId = setInterval(async () => {
        // If progress reaches or exceeds the target, clear the interval
        if (currentProgress >= targetProgress) {
          clearInterval(intervalId);
          return;
        }

        // Update progress and store it
        currentProgress += progressIncrement;
        const progrestrack = await chrome.storage.local.get('ProgressBar');
        if (progrestrack.ProgressBar < currentProgress) {
          await chrome.storage.local.set({ ProgressBar: currentProgress });
        }
      }, durationPerUrl);
    };
    updateProgressBar(urls);

    const htmlContents = await fetchAllUrls(urls);
    console.log('currentTab', tabId);
    // setTimeout(() => {
    if (type === 'webPage') {
      const { cancelClicked } = await chrome.storage.local.get('cancelClicked');
      console.log('cancelClicked out-->', cancelClicked);
      if (cancelClicked) {
        console.log('cancelClicked-->', cancelClicked);
        // await chrome.storage.local.set({ cancelClicked: false });
        return;
      }
      chrome.tabs
        .sendMessage(tabId, {
          command: 'scrapHtml',
          data: htmlContents,
          urls: urls,
        })
        .catch(async (error) => {
          if (error.message.includes('Receiving end does not exist')) {
            try {
              console.log('No tab id!');
              if (tabId) {
                await chrome.tabs.reload(tabId);
                setTimeout(() => {
                  if (tabId)
                    chrome.tabs.sendMessage(tabId, {
                      command: 'scrapHtml',
                      data: htmlContents,
                      urls: urls,
                    });
                }, 3000);
              }
            } catch (err) {
              console.log('error', err);
            }
          }
        });
    } else if (type === 'gsearch') {
      const { cancelClicked } = await chrome.storage.local.get('cancelClicked');
      console.log('cancelClicked out-->', cancelClicked);
      if (cancelClicked) {
        console.log('cancelClicked-->', cancelClicked);
        // await chrome.storage.local.set({ cancelClicked: false });
        return;
      }
      chrome.tabs
        .sendMessage(tabId, {
          command: 'scrapHtmlGoogle',
          data: htmlContents,
          urls: urls,
        })
        .catch(async (error) => {
          console.log('html google done ');
          if (error.message.includes('Receiving end does not exist')) {
            try {
              console.log('No tab id!');
              if (tabId) {
                await chrome.tabs.reload(tabId);
                setTimeout(() => {
                  if (tabId)
                    chrome.tabs.sendMessage(tabId, {
                      command: 'scrapHtmlGoogle',
                      data: htmlContents,
                      urls: urls,
                    });
                }, 3000);
              }
            } catch (err) {
              console.log('error', err);
            }
          }
        });
    }
  } catch (error) {
    console.error('Error fetching or processing URLs:', error);
  }
}
interface TabInfo {
  id: number;
  url?: string;
  title?: string;
  favicon?: string;
}

// Function to handle tab events
async function handleTabEvent(tab: chrome.tabs.Tab) {
  const org = await chrome.storage.local.get('organization');
  const orgKey = org.organization as keyof typeof instances;
  let FRONTEND_HOST = instances[orgKey]?.FRONTEND_HOST;
  console.log('tab =>', tab);
  if (
    tab.url &&
    tab.id &&
    !tab.url.startsWith('chrome://') &&
    // !tab.url.includes('https://www.google.com/search') &&
    !tab.url.includes(`${FRONTEND_HOST}page/`) &&
    tab.status === 'complete' &&
    tab.active === true
  ) {
    const data = await chrome.storage.local.get('WebActivityScrappedData');
    let trackedTabs = data.WebActivityScrappedData;
    console.log('trackedTabs 123', trackedTabs);
    const tabExists = trackedTabs.some(
      (trackedTab: { pageUrl: string | undefined }) =>
        trackedTab.pageUrl === tab.url
    );
    if (!tabExists) {
      const tabInfo: TabInfo = {
        id: tab.id,
        url: tab.url,
        title: tab.title,
        favicon: tab.favIconUrl,
      };
      console.log('Tab added to the list:', tabInfo);
      chrome.tabs
        .sendMessage(tab.id, { command: 'recordTab', tab: tabInfo })
        .catch(async (error) => {
          if (
            error.message.includes('Receiving end does not exist') &&
            tab.id
          ) {
            await chrome.tabs.reload(tab.id);
            setTimeout(() => {
              if (tab.id) {
                chrome.tabs.sendMessage(tab.id, {
                  command: 'recordTab',
                  tab: tabInfo,
                });
              }
            }, 3000);
          }
        });
    } else {
      console.log('Tab already tracked:', tab);
      console.log('Array of tracked tabs:', trackedTabs);
    }
  } else {
    console.log('Invalid or incomplete tab:', tab);
  }
}

// Function to setup tab event listeners
function setupTabEventListeners() {
  // listen for tab activation
  chrome.tabs.onActivated.addListener(async (activeInfo) => {
    const { isRecording } = await chrome.storage.local.get('isRecording');
    if (isRecording === 'recording') {
      chrome.tabs.get(activeInfo.tabId, (tab) => {
        handleTabEvent(tab);
      });
    }
  });

  // listen for tab updation
  chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    if (changeInfo.status === 'complete') {
      const { isRecording } = await chrome.storage.local.get('isRecording');
      if (isRecording === 'recording') {
        chrome.tabs.get(tabId, (tabDetails) => {
          handleTabEvent(tabDetails);
        });
      }
    }
  });

  // refresh current page in order to be tracked if required
  chrome.tabs.query({ currentWindow: true, active: true }).then((tabs) => {
    console.log('current active tabs for web recording:', tabs);
    if (tabs.length > 0 && tabs[0].id) {
      chrome.tabs.reload(tabs[0].id);
    }
  });
}
const getSearchQuery = (searchString: string) => {
  // Find the last index of the hyphen
  const lastHyphenIndex = searchString.lastIndexOf(' - ');

  // Extract the string from the start to the last hyphen (trimmed to remove extra spaces)
  const result = searchString.substring(0, lastHyphenIndex).trim();

  console.log(result); // Output: "opvee - overdose"
  return result;
};

setTimeout(() => {
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.command === 'open_popup') {
      chrome.action.openPopup();
    }
  });
}, 4000);

// set extension title
chrome.action.setTitle({
  title: 'Save to Auxee.',
});

chrome.runtime.onInstalled.addListener(async (details) => {
  if (details.reason === 'install') {
    console.log('Extension installed');

    const targetUrl = 'https://sit.auxee.com/page/';

    // Check if a tab with the URL is already open
    chrome.tabs.query({}, (tabs) => {
      const existingTab = tabs.find(
        (tab) => tab.url && tab.url.startsWith(targetUrl)
      );

      if (existingTab && existingTab.id) {
        // Redirect to the existing tab
        chrome.tabs.update(existingTab.id, { active: true });
      }
    });

    // Broadcast a message to all tabs
    chrome.tabs.query({}).then(async (tabs) => {
      for (const tab of tabs) {
        if (tab.id) {
          await chrome.tabs.sendMessage(tab.id, {
            command: 'installedExtension',
          });
        }
      }
    });

    // Store some default data in storage if needed
    chrome.storage.local.set({ installed: true });
  } else {
    // You can also handle updates if needed, for example:

    console.log('Extension updated');
    await chrome.storage.local.set({ ProgressBar: 10 });
  }
});

chrome.runtime.onSuspend.addListener(() => {
  console.log('Extension is being unloaded or uninstalled');
  chrome.tabs.query({}).then(async (tabs) => {
    for (const tab of tabs) {
      if (tab.id) {
        await chrome.tabs.sendMessage(tab.id, { command: 'unloadedExtension' });
      }
    }
  });
});

chrome.runtime.onUpdateAvailable.addListener((s) => {
  console.log('------->', s);
  // Handle any update logic here
});

setInterval(() => {
  chrome.action.getUserSettings((settings) => {
    chrome.tabs.query({}, async function (tabs) {
      const org = await chrome.storage.local.get('organization');
      const orgKey = org.organization as keyof typeof instances;
      let FRONTEND_HOST = instances[orgKey]?.FRONTEND_HOST;
      for (const tab of tabs) {
        // Check if the tab URL is exactly `${FRONTEND_HOST}`
        if (tab.url && tab.url.includes(`${FRONTEND_HOST}`) && tab.id) {
          await chrome.tabs.sendMessage(tab.id, {
            command: 'extensionCheck',
            settings: settings.isOnToolbar,
          });
        }
      }
    });

    // localStorage.setItem('isPinned', settings.isPinned ? 'true' : 'false');
  });
}, 5000);

const recordWebActivityTimer = () => {
  let minutes = 0;
  let seconds = 0;

  const interval = setInterval(async () => {
    // await chrome.runtime.sendMessage({ command: "recordWebActivityTimeOver", status: false })
    await chrome.storage.local.set({ recordWebActivityTimeOver: false });
    const { cancelClicked } = await chrome.storage.local.get('cancelClicked');
    if (cancelClicked) {
      clearInterval(interval);
      return;
    }
    // Increment the time
    seconds++;
    if (seconds === 60) {
      seconds = 0;
      minutes++;
    }

    console.log('minutes', minutes);
    // Stop the timer once 10 minutes are reached
    if (minutes === 10) {
      try {
        chrome.action
          .openPopup()
          .then((c) => {
            console.log('open popup: ', c);
          })
          .catch((e) => {
            console.log('timer error: ', e);
          });
        await chrome.storage.local.set({ recordWebActivityTimeOver: true });
        chrome.runtime
          .sendMessage({ command: 'recordWebActivityTimeOver', status: true })
          .then((c) => {
            console.log('message send: ', c);
          })
          .catch((e) => {
            console.log('timer sendMessage : ', e);
          });
        clearInterval(interval);
        // await chrome.storage.local.set({ recordWebActivityTimeOver: false })
        console.log('Timer reached 10 minutes!');
      } catch (error) { }
    }
  }, 1000); // Update every second (1000ms)
};

chrome.tabs.onCreated.addListener(function (tab) {
  // Check if the URL of the newly created tab matches the condition
  if (
    tab.url &&
    tab.url.includes('https://www.google.com/search?q=opvee&pageId')
  ) {
    // Open the popup when the condition is met
    chrome.action.openPopup();
  }
});

chrome.tabs.onUpdated.addListener(function (tabId, changeInfo, tab) {
  // Check if the URL of the updated tab matches the condition and is fully loaded
  if (
    tab.url &&
    tab.url.startsWith('https://www.google.com/search?q=') &&
    tab.url.includes('pageId') &&
    changeInfo.status === 'complete'
  ) {
    // Open the popup when the condition is met
    chrome.action.openPopup();
  }
});
