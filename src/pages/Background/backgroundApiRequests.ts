import axios from 'axios';
// import { BE_HOST } from '../../../environment';
import { instances } from '../env';

export const getAccessToken = (): Promise<string> => {
  return new Promise((resolve, reject) => {
    chrome.storage.local.get('accessToken', (result) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError);
      } else {
        resolve('Bearer ' + result.accessToken);
      }
    });
  });
};

let isRequestInFlight = false;

export const saveScrapedPageToNotebookRequest = async (
  scrapedContent: string | undefined,
  pageDetails: any,
  selectedNotebooks: any,
  requiredCredentials: boolean | undefined,
  imageUrl: string | undefined,
  linkedUrlsData: any | undefined
): Promise<{ message: string; res?: any }> => {
  if (isRequestInFlight) {
    return { message: 'A request is already in progress' };
  }
  console.log('called save to webpage');
  try {
    isRequestInFlight = true;
    const accessToken = await getAccessToken();
    const headers = {
      Authorization: accessToken,
      'Content-Type': 'application/json',
    };
    let data;
    if (!linkedUrlsData) {
      if (!selectedNotebooks) {
        return { message: 'failed' };
      }

      const notebooks = selectedNotebooks.map(
        (items: { cardId: any; pageId: any; label: string }) => {
          return {
            cardId: items.cardId,
            pageId: items.pageId,
          };
        }
      );

      data = {
        pageTitle: pageDetails.title,
        pageUrl: pageDetails.url,
        type: 'WEB_PAGE_SCRAPING',
        requiredCredentials: requiredCredentials,
        capturedLinkedContent: false,
        pageName: extractDomain(pageDetails.url) || '',
        pageCards: notebooks,
        scrappedContent: scrapedContent,
        searchParameters: {},
        faviconUrl: pageDetails.favIconUrl,
        location: '',
        imageUrl: imageUrl,
        linkedUrls: [],
      };
    } else {
      data = linkedUrlsData;
    }
    const org = await chrome.storage.local.get('organization');
    const orgKey = org.organization as keyof typeof instances;
    const BE_HOST = instances[orgKey]?.BE_HOST;

    // //console.log('data ==>', data);
    const config = {
      method: 'post',
      url: `${BE_HOST}/webpage/create`,
      headers: headers,
      data: data,
    };

    const response = await axios.request(config);
    console.log('response to save to webpage', response);
    const res = response.data;
    console.log('resp to save to webpage', res);
    console.log(res);
    if (res.status === 'success') {
      return { message: 'success', res: res };
    } else {
      return { message: 'failed' };
    }
  } catch (error) {
    console.error('Request failed:', error);
    return { message: 'failed' };
  } finally {
    isRequestInFlight = false;
  }
};

export function extractDomain(url: any) {
  // Regex to match domain in URLs (supports http, https, www, without www, etc.)
  const domainRegex = /^(?:https?:\/\/)?(?:www\.)?([^\/\r\n]+)(?:\/|$)/i;
  const match = url.match(domainRegex);
  return match && match[1];
}

// google search result API call
export const saveGoogleSearchResultsRequest = async (
  data: any
): Promise<{ message: string; res?: any }> => {
  if (isRequestInFlight) {
    return { message: 'A request is already in progress' };
  }
  await chrome.storage.local.set({ ProgressBar: 90 });
  try {
    isRequestInFlight = true;
    const accessToken = await getAccessToken();
    console.log('accessstoken for api callign', accessToken);
    const headers = {
      Authorization: accessToken,
      'Content-Type': 'application/json',
    };
    const org = await chrome.storage.local.get('organization');
    const orgKey = org.organization as keyof typeof instances;
    const BE_HOST = instances[orgKey]?.BE_HOST;

    //console.log('data ==>', data);
    const config = {
      method: 'post',
      url: `${BE_HOST}/webpage/create`,
      headers: headers,
      data: data,
    };

    const response = await axios.request(config);
    console.log('response', response);
    const res = response.data;
    console.log('------->', res);
    if (res.status === 'success') {
      return { message: 'success', res: res };
    } else {
      return { message: 'failed' };
    }
  } catch (error) {
    console.error('Request failed:', error);
    return { message: 'failed' };
  } finally {
    isRequestInFlight = false;
  }
};

export const saveInternalFiles = async (data: any) => {
  console.log('function called');
  try {
    // isRequestInFlight = true;
    const accessToken = await getAccessToken();
    const headers = {
      Authorization: accessToken,
      'Content-Type': 'application/json',
    };

    const org = await chrome.storage.local.get('organization');
    const orgKey = org.organization as keyof typeof instances;
    const BE_HOST = instances[orgKey]?.BE_HOST;

    const config = {
      method: 'post',
      url: `${BE_HOST}/storage/copy`,
      headers: headers,
      data: data,
    };

    const response = await axios.request(config);
    console.log('response', response);
    const res = response.data;
    console.log('------->', res);
    if (res.status === 'success') {
      return { message: 'success', res: res };
    } else {
      return { message: 'failed' };
    }
  } catch (error) {
    console.error('Request failed:', error);
    return { message: 'failed' };
  }
};
function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const saveRecordWebActivityRequest = async (
  data: any
): Promise<{ message: string; res?: any }> => {
  await chrome.storage.local.set({ ProgressBar: 50 });
  let payload = JSON.stringify(data);
  console.log('payload', payload);
  if (isRequestInFlight) {
    return { message: 'A request is already in progress' };
  }

  try {
    isRequestInFlight = true;
    const accessToken = await getAccessToken();
    const headers = {
      Authorization: accessToken,
      'Content-Type': 'application/json',
    };

    const org = await chrome.storage.local.get('organization');
    const orgKey = org.organization as keyof typeof instances;
    const BE_HOST = instances[orgKey]?.BE_HOST;

    let config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: `${BE_HOST}/ai/recommendation/create`,
      headers: headers,
      data: payload,
      onDownloadProgress: (progressEvent: any) => {
        // Track download progress (e.g., during a large file upload)
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        console.log('percentCompleted', percentCompleted);
        // setProgress();  // Update progress here
      },
    };

    const response = await axios.request(config);
    console.log(response);
    const res = response.data;
    console.log(res);
    if (response.status === 201) {
      return { message: 'success', res: res };
    } else {
      return { message: 'failed' };
    }
  } catch (error) {
    console.error('Request failed:', error);
    return { message: 'failed' };
  } finally {
    isRequestInFlight = false;
  }
};

export async function fetchAllUrls(urls: string[]): Promise<string[] | null> {
  const failedUrls: string[] = [];
  const results: string[] = [];

  for (let url of urls) {
    const { cancelClicked } = await chrome.storage.local.get('cancelClicked');
    console.log('cancelClicked out-->', cancelClicked);
    if (cancelClicked) {
      console.log('cancelClicked-->', cancelClicked);

      break;
    }
    if (!/^https?:\/\//i.test(url)) {
      url = 'https://' + url;
    }

    try {
      console.log('Running for:', url);
      const response = await axios.get(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        },
      });
      results.push(response.data);
    } catch (error) {
      console.error('Failed to fetch URL:', url, error);
      failedUrls.push(url);
      results.push('');
    }

    // Delay between requests
    await delay(1000); // 2 seconds delay
  }

  if (failedUrls.length > 0) {
    await chrome.storage.local.set({ failedLinkedUrls: failedUrls });
  }

  return results;
}
