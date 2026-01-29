import {
  cleanAndExtractHTML,
  extractDomain,
  extractEmailsFromHTML,
  extractPhoneNumbersFromHTML,
  requiresLogin,
} from './utils';

// Extracts data from HTML content
export async function extractDataFromHtml(htmlContent, url) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(htmlContent, 'text/html');

  let scrappedContent = await cleanAndExtractHTML(doc);

  let emailString = extractEmailsFromHTML(doc);
  let phoneNumbers = extractPhoneNumbersFromHTML(doc);
  scrappedContent =
    scrappedContent + '\n Emails:' + emailString + '\n Contact:' + phoneNumbers;
  const faviconUrl = getFaviconUrl(doc);
  const pageTitle = getPageTitle(doc);
  const imageUrl = getFirstImageUrl(doc);
  const pageName = extractDomain(url) || '';
  const requiredCredentials = requiresLogin(doc);

  return {
    scrappedContent,
    faviconUrl,
    pageTitle,
    pageUrl: url,
    imageUrl,
    pageName,
    requiredCredentials,
  };
}

// Extracts the favicon URL from the document
function getFaviconUrl(doc) {
  const faviconElement = doc.querySelector(
    "link[rel='icon'], link[rel='shortcut icon']"
  );
  if (faviconElement && faviconElement instanceof HTMLLinkElement) {
    return faviconElement.href;
  }
  return null;
}

// Extracts the page title from the document
function getPageTitle(doc) {
  return doc.title || '';
}

// Extracts the first image URL from the document
export function getFirstImageUrl(doc) {
  if (!doc) {
    doc = document;
  }
  const firstImage = doc.querySelector('img');
  return firstImage ? firstImage.src : null;
}

// Helper function to remove elements by tag name
