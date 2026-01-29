import axios from 'axios';
import { jwtDecode } from 'jwt-decode';
// import { BE_HOST, MS_CLIENT_ID, MS_TENANT_ID } from "../../.././../../environment";
import { instances } from '../../../env';
const org = await chrome.storage.local.get('organization');
const orgKey = org.organization as keyof typeof instances;
let BE_HOST = instances[orgKey]?.BE_HOST;
const MS_CLIENT_ID = instances['emergent']?.MS_CLIENT_ID;
const MS_TENANT_ID = instances['emergent']?.MS_TENANT_ID;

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

export const loginAPiRequest = async (
  email: string,
  name: string,
  sub: string,
  provider: string
) => {
  try {
    const data = {
      email: email,
      name: name,
      sub: sub,
      provider: provider,
    };

    const config = {
      method: 'post',
      url: `${BE_HOST}/auth`,
      headers: {
        'Content-Type': 'application/json',
      },
      data: data,
    };

    const response = await axios.request(config);
    const res = response.data;
    if (res.message === 'Login failed') {
      return 'Login failed';
    }
    console.log(res);
    return res;
  } catch (error) {
    console.log(error);
    return 'failed';
  }
};

export const getNotebooksRequest = async (currentFeature: string) => {
  try {
    const org = await chrome.storage.local.get('organization');
    const orgKey = org.organization as keyof typeof instances;
    let BE_HOST = instances[orgKey]?.BE_HOST;
    const MS_CLIENT_ID = instances['emergent']?.MS_CLIENT_ID;
    const MS_TENANT_ID = instances['emergent']?.MS_TENANT_ID;
    const accesstoken = await getAccessToken();
    let config = {
      method: 'get',
      maxBodyLength: Infinity,
      url: `${BE_HOST}/page/lookups?type=${currentFeature}`,
      headers: {
        Authorization: accesstoken,
      },
    };

    const response = await axios.request(config);
    // //console.log('response fom get notebook API', response.data);

    if (response.data.status === 'success') {
      return response.data.data;
    } else {
      return 'failed';
    }
  } catch (error) {
    console.log(error);
    return 'failed';
  }
};

export const createNewNotebookPage = async (newNotebookTitle: string) => {
  try {
    const org = await chrome.storage.local.get('organization');
    const orgKey = org.organization as keyof typeof instances;
    let BE_HOST = instances[orgKey]?.BE_HOST;
    // const MS_CLIENT_ID = instances['emergent']?.MS_CLIENT_ID;
    // const MS_TENANT_ID = instances['emergent']?.MS_TENANT_ID;
    const accessToken = await getAccessToken();
    let config = {
      method: 'post',
      maxBodyLength: Infinity,
      url: `${BE_HOST}/page`,
      headers: {
        Authorization: accessToken,
      },
      data: { title: newNotebookTitle },
    };

    const response = await axios.request(config);
    // // //console.log('response.data', response.data);
    if (response.data.status === 'success') {
      return response.data.data;
    } else {
      return 'failed';
    }
  } catch (error) {
    console.log(error);
    return 'failed';
  }
};

// chrome extension authentication
interface GoogleAPIResponse {
  name: string;
  email: string;
  picture: string;
  sub: string;
  // Add more fields if needed
}

export const googleAuth = async (): Promise<{
  googleAccessToken: string;
  nameOfUser: string;
  emailOfUser: string;
  picture: string;
  sub: string;
}> => {
  let googleAccessToken: string;
  try {
    const tokenResponse = await chrome.identity.getAuthToken({
      interactive: true,
    });

    googleAccessToken = tokenResponse.token as string;
  } catch (error) {
    throw new Error('Failed to get Google Access Token');
  }

  let googleAPIRes: GoogleAPIResponse;
  try {
    const response = await fetch(
      `https://www.googleapis.com/oauth2/v3/userinfo?access_token=${googleAccessToken}`
    );
    googleAPIRes = (await response.json()) as GoogleAPIResponse;
    // //console.log('googleAPIRes', googleAPIRes);
  } catch (error) {
    throw new Error('Failed to fetch user info from Google API');
  }

  const { name, email, picture, sub } = googleAPIRes;
  console.log(
    'googleAccessToken, nameOfUser: name, emailOfUser: email ==>',
    googleAccessToken,
    name,
    email,
    picture,
    sub
  );

  return {
    googleAccessToken,
    nameOfUser: name,
    emailOfUser: email,
    picture,
    sub,
  };
};

// Microsoft login

interface MicrosoftTokenPayload {
  name: string;
  email: string;
  picture?: string; // Optional, not always provided
  sub: string;
  preferred_username: string;
}

export const microSoftAuth = async (): Promise<{
  googleAccessToken: string;
  nameOfUser: string;
  emailOfUser: string;
  picture: string;
  sub: string;
}> => {
  let googleAccessToken: string;
  let name: string;
  let email: string;
  let picture: string = ''; // Default value
  let sub: string;

  try {
    const nonce = generateNonce();
    console.log(MS_TENANT_ID, '\n====\n', MS_CLIENT_ID);
    const authURL = `https://login.microsoftonline.com/${MS_TENANT_ID}/oauth2/v2.0/authorize?client_id=${MS_CLIENT_ID}&response_type=token%20id_token&redirect_uri=${encodeURIComponent(
      chrome.identity.getRedirectURL()
    )}&scope=openid%20profile%20email&nonce=${nonce}`;

    const redirectUrl = await new Promise<string>((resolve, reject) => {
      chrome.identity.launchWebAuthFlow(
        {
          url: authURL,
          interactive: true,
        },
        function (redirectUrl) {
          if (chrome.runtime.lastError) {
            reject(chrome.runtime.lastError);
          } else if (redirectUrl) {
            resolve(redirectUrl);
          }
        }
      );
    });

    const params = new URLSearchParams(new URL(redirectUrl).hash.substring(1));
    googleAccessToken = params.get('id_token') as string;

    if (!googleAccessToken) {
      throw new Error('Failed to obtain id_token');
    }

    // Decode the id_token to get user info
    const decodedToken = jwtDecode<MicrosoftTokenPayload>(googleAccessToken);

    // Extract user details from the decoded token
    name = decodedToken.name;
    email = decodedToken.email || decodedToken.preferred_username;
    sub = decodedToken.sub;
    picture = decodedToken.picture || ''; // In case a picture is provided in the token

    console.log(
      'googleAccessToken ==>',
      googleAccessToken,
      '\nnameOfUser ==>',
      name,
      '\nemailOfUser ==>',
      email,
      '\npicture ==>',
      picture,
      '\nsub ==>',
      sub
    );

    return {
      googleAccessToken,
      nameOfUser: name,
      emailOfUser: email,
      picture: picture || '',
      sub,
    };
  } catch (error) {
    throw new Error('Failed to authenticate with Microsoft: ' + error);
  }
};

function generateNonce() {
  return crypto.getRandomValues(new Uint32Array(1))[0].toString(16);
}
