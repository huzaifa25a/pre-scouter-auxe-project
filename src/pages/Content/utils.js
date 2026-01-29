export function ScrapGpage() {
  // Select all search result containers and convert NodeList to Array
  let myArr = Array.from(document.querySelectorAll('.tF2Cxc'));

  // Filter out elements related to "People also ask" or hidden cards
  myArr = myArr.filter((element) => {
    return !element.closest('.related-question-pair, .BVG0Nb'); // Modify selectors as needed based on the page structure
  });

  let resultArr = myArr.map((element) => {
    // Extract favicon URL
    let faviconElement = element.querySelector('img');
    let favicon = faviconElement ? faviconElement.src : '';

    // Extract link URLError: No tab with id:
    let linkElement = element.querySelector('a');
    let link = linkElement ? linkElement.href : '';

    // Extract title
    let titleElement = element.querySelector('h3');
    let title = titleElement ? titleElement.innerText : '';

    // Extract description using the provided class
    let descElement = element.querySelector(
      '.VwiC3b.yXK7lf.p4wth.r025kc.hJNv6b.Hdw6tb'
    );
    let desc = descElement ? descElement.innerText : '';

    return { favicon, link, title, desc };
  });

  // Log the extracted details
  return resultArr;
  // console.log(resultArr);
}

// Recursive function to convert a node and its children to Markdown
function convertNodeToMarkdown(node) {
  // For text nodes, clean and return the text
  if (node.nodeType === Node.TEXT_NODE) {
    return cleanParagraph(node.textContent);
  }

  // For element nodes, process based on the tag type
  if (node.nodeType === Node.ELEMENT_NODE) {
    let markdown = '';
    const tagName = node.tagName.toLowerCase();

    // Handle headings (h1-h6)
    if (/^h[1-6]$/.test(tagName)) {
      const level = parseInt(tagName[1]);
      // Use the textContent of the heading to preserve any inline formatting from child nodes
      markdown += `${'#'.repeat(level)} ${node.textContent.trim()}\n\n`;
      return markdown;
    }

    // Handle paragraphs and divs as block elements
    else if (tagName === 'p' || tagName === 'div') {
      node.childNodes.forEach((child) => {
        markdown += convertNodeToMarkdown(child);
      });
      // Ensure a new paragraph break if content exists
      if (markdown.trim()) {
        markdown += '\n\n';
      }
      return markdown;
    }

    // Handle unordered and ordered lists
    else if (tagName === 'ul' || tagName === 'ol') {
      node.childNodes.forEach((child) => {
        if (child.tagName && child.tagName.toLowerCase() === 'li') {
          const prefix = tagName === 'ul' ? '- ' : '1. ';
          markdown += prefix + convertNodeToMarkdown(child).trim() + '\n';
        }
      });
      return markdown + '\n';
    }

    // Handle links
    else if (tagName === 'a') {
      const linkText = node.textContent.trim();
      const linkHref = node.getAttribute('href') || '';
      return `${linkText}`;
    }

    // Handle images
    else if (tagName === 'img') {
      const altText = node.getAttribute('alt') || '';
      const src = node.getAttribute('src') || '';
      return `![${altText}](${src})`;
    }

    // Handle tables
    else if (tagName === 'table') {
      let tableMarkdown = '\n';
      const rows = node.querySelectorAll('tr');
      if (rows.length > 0) {
        rows.forEach((row, rowIndex) => {
          let rowMarkdown = '| ';
          const cells = row.querySelectorAll('th, td');
          cells.forEach((cell) => {
            rowMarkdown += cell.textContent.trim() + ' | ';
          });
          tableMarkdown += rowMarkdown + '\n';
          if (rowIndex === 0) {
            tableMarkdown += '| ' + ' - |'.repeat(cells.length) + '\n';
          }
        });
      }
      return tableMarkdown + '\n';
    }

    // For other elements, process children recursively
    else {
      node.childNodes.forEach((child) => {
        markdown += convertNodeToMarkdown(child);
      });
      return markdown;
    }
  }
  return '';
}

export function cleanAndExtractHTML(doc) {
  console.log('inside the file utils');
  if (!doc) {
    doc = document;
  }
  return new Promise((resolve, reject) => {
    try {
      let formattedMarkdown = '';
      // Clone the original body to preserve the original structure
      const originalHtml = doc.body.cloneNode(true);
      console.log('originalHtml', originalHtml);

      // Clone again for processing
      const copiedHtml = originalHtml.cloneNode(true);
      console.log('cpp', copiedHtml);

      // Remove unwanted elements dynamically based on general patterns
      const tagsToRemove = [
        'header',
        'footer',
        'input',
        'textarea',
        'button',
        'img',
        'svg',
        'video',
        'script',
        'noscript',
        'iframe',
        'style',
        'form:not(:has(p))',
        'aside',
        'nav',
        'figcaption',
        '[role="banner"]',
        '[role="navigation"]',
        '[role="complementary"]',
        '[role="contentinfo"]',
        '[aria-hidden="true"]', // Remove hidden elements
        '[class*="cookie"]',
        '[class*="consent"]',
        '[class*="advert"]',
        '[id*="cookie"]',
        '[id*="banner"]',
        '[class*="tracking"]',
        '[style*="display: none"]', // Remove elements with display none
        '[style*="visibility: hidden"]',
        '.ot-acc-grpcntr',
        '.ot-acc-txt',
        '.ot-acc-grpdesc',
      ];
      tagsToRemove.forEach((tag) => removeElements(copiedHtml, tag));

      // Remove elements where `display: none` is explicitly set
      copiedHtml.querySelectorAll('*').forEach((el) => {
        if (window.getComputedStyle(el).display === 'none') {
          el.remove();
        }
      });
      const oneTrustElement = copiedHtml.querySelector('#onetrust-consent-sdk');
      if (oneTrustElement) {
        oneTrustElement.remove();
      }
      // Remove attributes from specific tags
      removeAttributes(copiedHtml, 'a', 'href');
      removeAttributes(copiedHtml, '*', 'style');
      removeAttributes(copiedHtml, '*', 'class');

      // Remove numbers and special characters
      removeNumbersAndSpecialCharacters(copiedHtml);

      // Remove empty tags while keeping <p> tags within forms
      removeEmptyTags(copiedHtml, 'p:not(:has(form *))');

      // Convert HTML to Markdown by traversing the DOM in order

      copiedHtml.childNodes.forEach((child) => {
        formattedMarkdown += convertNodeToMarkdown(child);
      });

      // Resolve the promise with the cleaned and formatted markdown text
      resolve(formattedMarkdown.trim());
    } catch (error) {
      // Reject the promise in case of an error
      reject(error);
    }
  });
}

// Helper function to remove elements by tag name or attribute
function removeElements(parent, selector) {
  const elements = parent.querySelectorAll(selector);
  elements.forEach((element) => element.remove());
}

// Helper function to remove specific attributes from elements
function removeAttributes(parent, selector, attribute) {
  const elements = parent.querySelectorAll(selector);
  elements.forEach((element) => {
    if (element.hasAttribute(attribute)) {
      element.removeAttribute(attribute);
    }
  });
}

// Helper function to remove numbers and special characters
function removeNumbersAndSpecialCharacters(parent) {
  const elements = parent.querySelectorAll('*');
  elements.forEach((element) => {
    if (
      element.childNodes.length === 1 &&
      element.childNodes[0].nodeType === Node.TEXT_NODE
    ) {
      let text = element.textContent.trim();
      text = text
        .replace(/\b(Salloway S|Rowe C|Burns JM|JAMA|\d{4};\d{3,4})\b/g, '')
        .trim();
      text = text.replace(/[-0-9#()/*]+/g, '').trim();
      element.textContent = text;
    }
  });
}

// Helper function to remove empty tags, with an optional exclusion for <p> tags inside forms
function removeEmptyTags(parent, excludeSelector = '') {
  const elements = Array.from(parent.querySelectorAll('*'));
  elements.forEach((element) => {
    if (
      element &&
      element.innerText !== undefined &&
      element.innerHTML !== undefined &&
      (!element.innerText.trim() || element.innerHTML.trim() === '') &&
      (!excludeSelector || !element.matches(excludeSelector))
    ) {
      element.remove();
    }
  });
}

// Helper function to clean paragraph content
function cleanParagraph(text) {
  return text
    .replace(/\u00a9.*$/, '') // Remove copyright symbols and text
    .replace(/\b(JAMA|doi:\S+|[A-Z][a-z]+\s\d{4};\d+:\d+–\d+)\b/g, '') // Remove journal citations, DOIs
    .replace(/\d{4};\d{3,4}:\d{1,4}–\d{1,4}/g, '') // Remove citation-like patterns
    .replace(/\[.*?\]/g, '') // Remove bracketed references
    .replace(/^\s+|\s+$/g, '') // Trim leading/trailing spaces
    .replace(/\s+/g, ' '); // Normalize whitespace
}

export function requiresLogin(doc) {
  const loginKeywords = [
    'login',
    'log in',
    'sign up',
    'sign in',
    'username',
    'password',
    'register',
    'create account',
  ];
  if (!doc) {
    doc = document;
  }

  // Check for keywords in anchor tags
  const anchorElements = doc.querySelectorAll('a');
  for (let anchor of anchorElements) {
    const anchorText = anchor.textContent.toLowerCase();
    for (let keyword of loginKeywords) {
      if (anchorText.includes(keyword)) {
        //console.log(`Keyword found in anchor: ${keyword}`);
        return true;
      }
    }
  }

  // Check for keywords in button tags
  const buttonElements = doc.querySelectorAll('button');
  for (let button of buttonElements) {
    const buttonText = button.textContent.toLowerCase();
    for (let keyword of loginKeywords) {
      if (buttonText.includes(keyword)) {
        //console.log(`Keyword found in button: ${keyword}`);
        return true;
      }
    }
  }

  return false;
}

function isElementVisible(element) {
  const style = window.getComputedStyle(element);
  return (
    style &&
    style.display !== 'none' &&
    style.visibility !== 'hidden' &&
    style.opacity !== '0' &&
    element.offsetWidth > 0 &&
    element.offsetHeight > 0
  );
}

export function getVisibleLinks() {
  const links = document.querySelectorAll('a'); // Select all anchor tags
  const visibleLinks = [];

  // Get header, footer, and script elements
  const header = document.querySelector('header');
  const footer = document.querySelector('footer');
  const scripts = document.querySelectorAll('script');

  links.forEach((link) => {
    console.log('hhhhh', link);
    if (
      !link.href ||
      link.href.startsWith('javascript:void(0)') ||
      link.href === '#'
    )
      return;
    // Check if the link is visible, not inside header, footer, or script tags
    const isInHeader = header && header.contains(link);
    const isInFooter = footer && footer.contains(link);
    const isInScript = Array.from(scripts).some((script) =>
      script.contains(link)
    );

    if (isElementVisible(link) && !isInHeader && !isInFooter && !isInScript) {
      visibleLinks.push(link.href);
    }
  });

  return visibleLinks;
}

export function getImageSrc() {
  const firstImage = document.querySelector('img');
  if (firstImage) {
    return firstImage.src;
  }
  return null; // Return null if no img element is found
}

//=========================================================================================================================================
//================================================================== UTILS ================================================================
//=========================================================================================================================================
// Function to extract data from an anchor element
function extractDataFromAnchor(anchor) {
  // Extracting the title
  const titleElement = anchor.querySelector('h3.LC20lb.MBeuO.DKV0Md');
  const title = titleElement ? titleElement.innerText : '';

  // Extracting the URL
  const urlElement = anchor.querySelector('a[jsname="UWckNb"]');
  const url = urlElement ? urlElement.href : '';

  // Extracting the description
  const descriptionElement = anchor.querySelector(
    'div.VwiC3b.yXK7lf.lVm3ye.r025kc.hJNv6b.Hdw6tb'
  );
  const description = descriptionElement ? descriptionElement.innerText : '';

  // Extracting the source
  const sourceElement = anchor.querySelector('span.VuuXrf');
  const source = sourceElement ? sourceElement.innerText : '';

  // Extracting the favicon or image URL
  const faviconElement = anchor.querySelector('div.eqA2re > img.XNo5Ab');
  const faviconUrl = faviconElement ? faviconElement.src : '';

  // Returning the extracted data as an object if at least one field is not empty
  if (title || url || description || source) {
    return {
      title: title,
      url: url,
      source: source,
      description: description,
      faviconUrl: faviconUrl, // Include favicon or image URL in the returned object
    };
  } else {
    return null; // Skip empty data objects
  }
}

//
// Global variables
const MAX_DATA_ENTRIES = 50;
let extractedData = [];
function handleMutations(mutationsList, observer) {
  for (const mutation of mutationsList) {
    if (mutation.type === 'childList') {
      // //console.log('A child node has been added or removed.');
      const anchors = document.querySelectorAll('.MjjYud');

      // Check if the URL is a Google search page and the data length is less than or equal to MAX_DATA_ENTRIES
      if (extractedData.length < MAX_DATA_ENTRIES) {
        // Iterate over the anchors to extract data
        for (const anchor of anchors) {
          const data = extractDataFromAnchor(anchor);
          if (data && extractedData.length < MAX_DATA_ENTRIES) {
            extractedData.push(data);
          }
        }
        console.log('Google search extracted data:', extractedData);

        // Check if the data length has reached or exceeded MAX_DATA_ENTRIES
        if (extractedData.length >= MAX_DATA_ENTRIES) {
          // //console.log('Data length reached maximum. Disconnecting observer.');
          observer.disconnect();
        } else {
          // Check if "More results" link exists and click it
          const moreResultsLink = document.querySelector(
            'a[aria-label="More results"]'
          );
          if (moreResultsLink) {
            // //console.log('Clicking on "More results" link.');
            moreResultsLink.click();
          }
        }
      } else {
        // If data length has reached or exceeded MAX_DATA_ENTRIES, disconnect observer
        // //console.log('Data length reached maximum. Disconnecting observer.');
        observer.disconnect();
      }
    }
  }
}

export function removeUnwantedUrls(urlArray) {
  return new Promise((resolve, reject) => {
    try {
      const uniqueUrls = new Set();
      const normalizedUrls = new Set();

      urlArray.forEach((url) => {
        const trimmedUrl = url.trim();
        const normalizedUrl = trimmedUrl.split('#')[0];

        if (!normalizedUrls.has(normalizedUrl)) {
          uniqueUrls.add(trimmedUrl);
          normalizedUrls.add(normalizedUrl);
        }
      });

      const filteredUrls = Array.from(uniqueUrls).filter(
        (url) => url !== '' && !shouldRemoveUrl(url)
      );
      resolve(filteredUrls);
    } catch (error) {
      reject(error);
    }
  });
}

export function shouldRemoveUrl(url) {
  const patterns = [
    /^(https?:\/\/)?(www\.)?(facebook|x|twitter|instagram|linkedin|tiktok|pinterest|youtube)\.com/,
    /^mailto:/,
    /^tel:\d/,
    // /\.pdf$/i,
    /\/#.+$/,
    /\.jpg$/i,
    /\.jpeg$/i,
    /\.png$/i,
    /\.gif$/i,
    /\.eot$/i,
    /\.otf$/i,
    /\.svg$/i,
    /\.ttf$/i,
    /\.woff$/i,
    /\.woff2$/i,
    /\.xml$/i,
    /\.pptx$/i,
    /\.xlsx$/i,
    /javascript:;/,
    /chrome-extension:\/\//,
  ];

  return (
    patterns.some((pattern) => pattern.test(url)) ||
    url.replaceAll(' ', '').length === 0
  );
}

export function extractDomain(url) {
  // Regex to match domain in URLs (supports http, https, www, without www, etc.)
  const domainRegex = /^(?:https?:\/\/)?(?:www\.)?([^\/\r\n]+)(?:\/|$)/i;
  const match = url.match(domainRegex);
  return match && match[1];
}
// extract emails
export function extractEmailsFromHTML(htmlContent) {
  let html;
  if (!htmlContent) {
    html = document.body.innerHTML;
  } else {
    html = htmlContent.body.innerHTML;
  }
  // Convert the HTML to string if it's not already
  html = html.toString();

  // Define the regex for matching emails
  const emailRegex = /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/gi;

  // Match the emails in the HTML content
  let listOfEmails = html.match(emailRegex) || [];

  // Use Set to remove duplicates
  const uniqueEmails = [...new Set(listOfEmails)];

  // Join the unique emails into a single string separated by commas
  const emailsString = uniqueEmails.join(', ');

  // Return the final comma-separated email string
  return emailsString;
}

// extract phone numbers
export function extractPhoneNumbersFromHTML(htmlContent) {
  let html;
  if (!htmlContent) {
    html = document.body.innerText;
  } else {
    html = htmlContent.body.innerText;
  }
  // Convert the HTML to string if it's not already
  html = html.toString();

  // Remove content inside <g> tags (both opening and closing tags and their content)
  html = html.replace(/<g[\s\S]*?>[\s\S]*?<\/g>/gi, '');

  // Remove all HTML tags to prevent matching numbers within attributes
  const textContent = html.replace(/<\/?[^>]+(>|$)/g, '');

  // Define a more precise regex for matching contact/phone numbers
  const phoneRegex =
    /(\+?\d{1,3}[\s.-]?)?(\(\d{3}\)[\s.-]?)?\d{3}[\s.-]?\d{4}/g;

  // Match the phone numbers in the text content
  let listOfPhones = textContent.match(phoneRegex) || [];

  // Filter out numbers that are too short or too long to be valid phone numbers
  listOfPhones = listOfPhones.filter((phone) => {
    const digits = phone.replace(/\D/g, ''); // Remove non-numeric characters
    return digits.length >= 10 && digits.length <= 15; // Ensure phone numbers are 10-15 digits long
  });

  // Use Set to remove duplicates
  const uniquePhones = [...new Set(listOfPhones)];

  // Join the unique phone numbers into a single string separated by commas
  const phonesString = uniquePhones.join(', ');

  // Return the final comma-separated phone number string
  return phonesString;
}
