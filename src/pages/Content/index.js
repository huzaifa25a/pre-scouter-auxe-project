import { instances } from '../env';
import { checkPagination } from './checkPagination';
import { crawlPagination } from './paginateGoogleSearch';
import { extractDataFromHtml } from './scrapLinkedUrls';
import {
  cleanAndExtractHTML,
  extractEmailsFromHTML,
  extractPhoneNumbersFromHTML,
  getImageSrc,
  getVisibleLinks,
  requiresLogin,
  ScrapGpage,
} from './utils';

let isAuxeeExtensionInstalled = true;
let requestInProcess = false;
console.log('Content script works!');
console.log('Must reload extension for modifications to take effect.');
console.log('Content script works!');
console.log('Must reload extension for modifications to take effect.');

// Main message listener using promise chains where possible
chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
  console.log('0 message => ', message);

  if (message.command === 'start_scrap') {
    console.log('---->');
    const requiredCredentials = requiresLogin();
    console.log('requiredCredentials ==> ', requiredCredentials);
    console.log('11111');

    cleanAndExtractHTML().then((extractedText) => {
      let formattedInnerText = ''; // Reset before assigning new extracted content
      formattedInnerText = extractedText;

      console.log('21111');
      const emailString = extractEmailsFromHTML();
      const phoneNumbers = extractPhoneNumbersFromHTML();
      formattedInnerText += ' ' + emailString + ' ' + phoneNumbers;
      const firstImageSrc = getImageSrc();
      console.log('formattedInnerText => ', formattedInnerText);
      if (formattedInnerText) {
        chrome.storage.local.get('cancelClicked').then(({ cancelClicked }) => {
          console.log('cancelClicked out-->', cancelClicked);
          if (!cancelClicked) {
            chrome.runtime.sendMessage({
              command: 'webPageExtractedData',
              data: formattedInnerText,
              requiredCredentials,
              firstImageSrc,
            });
          }
        });
      }
    });
  } else if (message.command === 'extract_linked_URLs') {
    chrome.storage.local
      .set({ ProgressBar: 10 })
      .then(() => {
        return chrome.storage.local.get('ProgressBar');
      })
      .then((ProgressBar) => {
        console.log('ProgressBar', ProgressBar);

        const activeUrl = document.URL;
        const urls = [activeUrl, ...getVisibleLinks()];
        console.log('Extracted URLs:', urls);
        // const activeUrl = document.URL;
        console.log('activeUrl', activeUrl);
        console.log('message.currentTab', message.currentTab);
        const requiredCredentials = requiresLogin();
        const firstImageSrc = getImageSrc();
        console.log('requiredCredentials ==> ', requiredCredentials);

        cleanAndExtractHTML().then(async (formattedInnerText) => {
          console.log('cleanandckeaaaa', formattedInnerText);
          chrome.storage.local.set(
            { formattedText: formattedInnerText },
            () => {
              console.log(
                'Value saved to chrome.storage.local:',
                formattedInnerText
              );
            }
          );

          const emailString = extractEmailsFromHTML();
          const phoneNumbers = extractPhoneNumbersFromHTML();
          formattedInnerText += ' ' + emailString + ' ' + phoneNumbers;
          chrome.storage.local
            .get('cancelClicked')
            .then(({ cancelClicked }) => {
              console.log('cancelClicked out-->', cancelClicked);
              if (!cancelClicked) {
                chrome.runtime.sendMessage({
                  command: 'processURL',
                  urls,
                  activeUrl,
                  activeUrlFormattedInnerText: formattedInnerText,
                  firstImageSrc,
                  currentTab: message.currentTab,
                  requiredCredentials,
                });
                chrome.storage.local.set({ ProgressBar: 20 });
              }
            });
        });
      });
  } else if (message.command === 'scrap_current_page') {
    console.log('scrap_current_page');
    const requiredCredentials = requiresLogin();
    console.log('requiredCredentials ==> ', requiredCredentials);

    const processPage = () => {
      return cleanAndExtractHTML().then((formattedInnerText) => {
        const emailString = extractEmailsFromHTML();
        const phoneNumbers = extractPhoneNumbersFromHTML();
        return formattedInnerText + ' ' + emailString + ' ' + phoneNumbers;
      });
    };

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        processPage().then((formattedInnerText) => {
          const firstImageSrc = getImageSrc();
          chrome.runtime.sendMessage({
            command: 'scrap_current_page_done',
            formattedInnerText,
            requiredCredentials,
            firstImageSrc,
          });
        });
      });
    } else {
      processPage().then((formattedInnerText) => {
        const firstImageSrc = getImageSrc();
        chrome.runtime.sendMessage({
          command: 'scrap_current_page_done',
          formattedInnerText,
          requiredCredentials,
          firstImageSrc,
        });
      });
    }
  } else if (message.command === 'scrap_current_gsearchPage') {
    console.log('scrap_current_page');
    const requiredCredentials = requiresLogin();
    console.log('requiredCredentials ==> ', requiredCredentials);
    cleanAndExtractHTML().then((formattedInnerText) => {
      const emailString = extractEmailsFromHTML();
      const phoneNumbers = extractPhoneNumbersFromHTML();
      formattedInnerText += ' ' + emailString + ' ' + phoneNumbers;
      const firstImageSrc = getImageSrc();
      chrome.storage.local.get('cancelClicked').then(({ cancelClicked }) => {
        console.log('cancelClicked out-->', cancelClicked);
        if (!cancelClicked) {
          chrome.runtime.sendMessage({
            command: 'scrap_current_gsearchPage_done',
            formattedInnerText,
            requiredCredentials,
            firstImageSrc,
          });
        }
      });
    });
  } else if (message.command === 'saveSearchQuery') {
    setGoogleSearchQuery();
  } else if (message.command === 'gsearchScrap') {
    chrome.storage.local.set({ ProgressBar: 20 }).then(() => {
      console.log('Received gsearchScrap command');
      console.log('Tab ID received:', message.tabId);
      const flag = checkPagination();
      if (flag) {
        console.log('flag', flag);
        console.log('go for extracing through the pagination ');
        crawlPagination().then(() => {
          chrome.storage.local.get('googleSearchResults').then((results) => {
            console.log('getting from the local', results);
          });
        });
      } else {
        console.log('call mutaion func from its file');
        crawlPagination().then(() => {
          console.log('call mutaion func from its file');
        });
      }
    });
  } else if (message.command === 'gsearchScrapAgain') {
    crawlPagination();
  } else if (message.command === 'scrapHtml') {
    Promise.all(
      message.data.map((html, index) =>
        extractDataFromHtml(html, message.urls[index])
      )
    ).then((results) => {
      console.log('1results :->', results);
      chrome.storage.local.get('cancelClicked').then(({ cancelClicked }) => {
        console.log('cancelClicked out-->', cancelClicked);
        if (!cancelClicked) {
          chrome.runtime.sendMessage({
            command: 'scrapHtmlDone',
            data: results,
          });
          chrome.storage.local.get('ProgressBar').then(({ ProgressBar }) => {
            console.log('progressssssss', ProgressBar);
            if (ProgressBar < 85) {
              chrome.storage.local.set({ ProgressBar: 85 });
              console.log('ProgressBar', ProgressBar);
            }
          });
        }
      });
    });
  } else if (message.command === 'scrapHtmlGoogle' && !requestInProcess) {
    requestInProcess = true;
    Promise.all(
      message.data.map((html, index) =>
        extractDataFromHtml(html, message.urls[index])
      )
    ).then((results) => {
      console.log('results :->', results);
      results = results.filter(
        (result) => result.scrappedContent !== '\n Emails:\n Contact:'
      );
      console.log('2results :->', results);
      chrome.storage.local.get('cancelClicked').then(({ cancelClicked }) => {
        console.log('cancelClicked out-->', cancelClicked);
        if (!cancelClicked) {
          // Use a flag to ensure the message is sent only once
          let messageSent = false;
          if (!messageSent) {
            console.log('message is sent');
            chrome.runtime.sendMessage({
              command: 'scrapHtmlGoogleDone',
              data: results,
            });
            messageSent = true;
          }
        }
        requestInProcess = false;
      });
    });
  } else if (message.command === 'installedExtension') {
    window.isAuxeeExtensionInstalled = true;
  } else if (message.command === 'unloadedExtension') {
    window.isAuxeeExtensionInstalled = false;
    localStorage.setItem('isAuxeeExtensionInstalled', false);
    const value = localStorage.getItem('isAuxeeExtensionInstalled');
    console.log('uninstall ext: ', value);
  } else if (message.command === 'checkAcessToken') {
    console.log('first');
    let count = 0;
    const authInterval = setInterval(() => {
      count++;
      const accessToken = localStorage.getItem('accessToken');
      if (accessToken) {
        console.log('Access Token 1:', accessToken);
        chrome.storage.local.set({ isAuthenticated: true });
        chrome.storage.local.set({ accessToken });
        chrome.runtime.sendMessage({ command: 'checkAcessTokenTrue' });
        clearInterval(authInterval);
      } else {
        console.log('No access token found in localStorage');
        chrome.storage.local.set({ isAuthenticated: false });
        chrome.storage.local.set({ accessToken: '' });
        if (count <= 1) {
          chrome.runtime.sendMessage({ command: 'checkAcessTokenFalse' });
        }
      }
    }, 1000);
  } else if (message.command === 'extensionCheck') {
    console.log('please pin the extension');
    localStorage.setItem('isPinned', message.settings ? 'true' : 'false');
  }
});

window.isAuxeeExtensionInstalled = true;
console.log('=================', window.isAuxeeExtensionInstalled);
console.log(
  '========isAuxeeExtensionInstalled=========',
  window.isAuxeeExtensionInstalled
);
console.log(
  '========isAuxeeExtensionInstalled2=========',
  isAuxeeExtensionInstalled
);

localStorage.setItem('isAuxeeExtensionInstalled', true);
const value = localStorage.getItem('isAuxeeExtensionInstalled');
console.log(value);

function setGoogleSearchQuery() {
  if (document.URL.includes('https://www.google.com/search')) {
    const textarea = document.getElementsByTagName('textarea');
    if (textarea[0]) {
      console.log('textarea[0].textContent', textarea[0].textContent);
      const searchQuery = textarea[0].textContent;
      chrome.storage.local.set({ googleSearchQuery: searchQuery });
    }
  }
}

// Second message listener for "recordTab"
chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
  if (message.command === 'recordTab') {
    let scrappedgdata;
    const tabDetails = message.tab;
    console.log('Received recordTab message:', tabDetails);
    if (tabDetails.url.includes('https://www.google.com/search')) {
      scrappedgdata = ScrapGpage();
      console.log('here is the data from google scrap', scrappedgdata);
    }
    cleanAndExtractHTML().then((WebActivityScrappedData) => {
      const emailString = extractEmailsFromHTML();
      const phoneNumbers = extractPhoneNumbersFromHTML();
      WebActivityScrappedData += ' ' + emailString + ' ' + phoneNumbers;
      console.log('WebActivityScrappedData:', WebActivityScrappedData);
      chrome.storage.local.get('WebActivityScrappedData').then((oldData) => {
        const existingData = oldData.WebActivityScrappedData || [];
        const tabExists = existingData.some(
          (trackedTab) => trackedTab.pageUrl === tabDetails.url
        );
        if (tabExists) return;
        const timestamp = new Date().toISOString();
        const data = {
          content: WebActivityScrappedData,
          faviconUrl: tabDetails.favicon,
          pageTitle: tabDetails.title,
          pageUrl: tabDetails.url,
          timestamp,
        };
        if (scrappedgdata) {
          existingData.push(scrappedgdata);
        } else {
          existingData.push(data);
        }
        console.log('recorded data to save', data);
        chrome.storage.local
          .set({
            WebActivityScrappedData: existingData,
          })
          .then(() => {
            console.log('Updated WebActivityScrappedData:', existingData);
            chrome.storage.local
              .get('WebActivityScrappedData')
              .then((dataaftersave) => {
                console.log(
                  'Data after save:',
                  dataaftersave.WebActivityScrappedData
                );
                chrome.runtime.sendMessage({
                  command: 'forwardTabInfoToPopup',
                  tab: tabDetails,
                });
              });
          });
      });
    });
  }
});

const micIcon = document.getElementsByClassName('XDyW0e');
if (micIcon.length > 0) {
  console.log('before micIcon', micIcon[0].style.width);
  micIcon[0].style.setProperty('width', 'auto', 'important');
  micIcon[0].style.setProperty('padding', '0 8px', 'important');
  console.log('after micIcon', micIcon[0].style.width);
}

const cameraIcon = document.getElementsByClassName('nDcEnd');
if (cameraIcon.length > 0) {
  console.log('before cameraIcon', cameraIcon[0].style.width);
  cameraIcon[0].style.setProperty('width', 'auto', 'important');
  cameraIcon[0].style.setProperty('padding', '0 8px', 'important');
  console.log('after cameraIcon', cameraIcon[0].style.width);
}

const observer = new MutationObserver(() => {
  console.log('auxee-logout-button');
  const buttonId = 'auxee-logout-button';
  const button = document.getElementById(buttonId);
  if (button) {
    console.log('Button found:', button);
    button.addEventListener('click', () => {
      console.log('inside logout');
      chrome.storage.local
        .get()
        .then((allKeys) => {
          const keys = Object.keys(allKeys);
          keys.forEach((key) => {
            if (
              key !== 'selectedNotebooks_Capture web page' &&
              key !== 'selectedNotebooks_Record web activity' &&
              key !== 'selectedNotebooks_Capture Google search' &&
              key !== 'selectedNotebooks_Capture web page_pageId' &&
              key !== 'selectedNotebooks_Capture web page'
            ) {
              chrome.storage.local.remove(key);
            }
          });
        })
        .then(() => {
          localStorage.removeItem('accessToken');
          console.log('inside logout');
          console.log('Button clicked!');
        });
      observer.disconnect();
    });
  }
});
observer.observe(document.body, { childList: true, subtree: true });

setTimeout(async () => {
  const org = await chrome.storage.local.get('organization');
  const orgKey = org.organization;
  const FRONTEND_HOST = instances[orgKey]?.FRONTEND_HOST;
  console.log('hello here');
  if (document.URL.includes(`${FRONTEND_HOST}page/`)) {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
      console.log('Access Token 2:', accessToken);
      chrome.storage.local.set({ isAuthenticated: true });
      chrome.storage.local.set({ accessToken });
    }
  }
}, 2000);

const Tokenobserver = new MutationObserver(() => {
  console.log('----------');
  let count = 0;
  const authInterval = setInterval(async () => {
    count++;
    const accessToken = localStorage.getItem('accessToken');
    const checkinstance = await chrome.storage.local.get('organization');
    chrome.storage.local.get('isAuthenticated').then(({ isAuthenticated }) => {
      if (
        accessToken &&
        !isAuthenticated &&
        Object.keys(checkinstance).length > 0
      ) {
        console.log('Access Token 3:', accessToken);
        chrome.storage.local.set({ isAuthenticated: true });
        chrome.storage.local.set({ accessToken });
        chrome.runtime.sendMessage({ command: 'checkAcessTokenTrue' });
        clearInterval(authInterval);
      }
    });
  }, 1000);
  Tokenobserver.disconnect();
});
Tokenobserver.observe(document.body, { childList: true, subtree: true });
