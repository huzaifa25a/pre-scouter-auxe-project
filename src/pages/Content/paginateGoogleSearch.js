import { shouldRemoveUrl } from './utils';

export async function crawlPagination() {
  console.log('first');
  let pdfUrls = []; // Array to store PDF URLs
  let extractedData = []; // Array to store extracted data

  async function extractDataFromAnchor(anchor) {
    const urlElement = anchor.querySelector('a[jsname="UWckNb"]');
    const url = urlElement ? urlElement.href : '';
    const pdfClasses = [
      'ZGwO7',
      's4H5Cf',
      'Af9bid',
      'AvolPe',
      'b7GjXe',
      'RiJqbb',
    ];

    // Check if any of the PDF-related classes are present in the anchor
    const pdfElement = pdfClasses.some((className) =>
      anchor.classList.contains(className)
    );
    if (pdfElement && pdfElement.innerText === 'PDF') {
      console.log('inside the pdf extract');
      // If it's a PDF, push the URL to the pdfUrls array
      pdfUrls.push(url);
      console.log(`PDF URL found: ${url}`);
      return { url }; // Don't return the URL, instead add to pdfUrls
    }
    if (url) {
      return { url }; // Return regular URL data
    } else {
      return null;
    }
  }

  const { selectedValue } = await chrome.storage.local.get('selectedValue');
  console.log('selectedValue', selectedValue);
  let MAX_DATA_ENTRIES = selectedValue || 10; // Default to 10 if selectedValue is undefined
  console.log('====MAX_DATA_ENTRIES===', MAX_DATA_ENTRIES);
  let { googleSearchResults } = await chrome.storage.local.get(
    'googleSearchResults'
  );
  extractedData = googleSearchResults ? [...googleSearchResults] : [];
  console.log('extractedData ======>', extractedData);
  console.log('MAX_DATA_ENTRIES ======>', MAX_DATA_ENTRIES);

  await new Promise((resolve) => setTimeout(resolve, 6000));
  let anchors = document.querySelectorAll('.tF2Cxc');
  // let anchors = document.getElementsByClassName(
  //   'g Ww4FFb vt6azd tF2Cxc asEBEc'
  // );
  console.log('anchors==>', anchors);

  let firstLink = document.getElementsByClassName(
    'yp1CPe wDYxhc NFQFxe viOShc LKPcQc'
  );
  console.log('firstlink==>', firstLink);

  if (firstLink.length > 0) {
    const data = await extractDataFromAnchor(firstLink[0]);
    if (data) {
      extractedData.push(data);
    }
  } else {
    firstLink = document.querySelectorAll('.hlcw0c');
    if (firstLink.length >= 1) {
      const data = await extractDataFromAnchor(firstLink[0]);
      if (data) {
        extractedData.push(data);
      }
    }
  }

  console.log('anchors', anchors);

  let i = 0; // Initialize a counter for the loop
  while (extractedData.length <= MAX_DATA_ENTRIES && i < anchors.length) {
    const doc = anchors[i]; // Get the current anchor
    console.log('one by one urls', doc);
    console.log(
      'extractedData.length ---------> ',
      extractedData.length,
      '\nand ---',
      MAX_DATA_ENTRIES
    );

    const data = await extractDataFromAnchor(doc);

    if (
      data &&
      !shouldRemoveUrl(data.url) // Only add the data if it meets your conditions
    ) {
      extractedData.push(data);
    }

    console.log('Google search extracted data1:', extractedData);

    // Save the extracted data to Chrome's local storage
    await chrome.storage.local.set({ googleSearchResults: extractedData });
    console.log('Data saved to Chrome storage');

    i++; // Move to the next anchor
  }

  if (MAX_DATA_ENTRIES <= extractedData.length) {
    console.log('check for the length', MAX_DATA_ENTRIES);
    console.log('current length ', extractedData.length);
    const { cancelClicked } = await chrome.storage.local.get('cancelClicked');
    console.log('cancelClicked out-->', cancelClicked);
    if (!cancelClicked) {
      await chrome.runtime.sendMessage({
        command: 'gSearchScrap_Done',
        extractedData: extractedData,
        // pdfUrls: pdfUrls, // Send the PDF URLs separately
      });
    }
  } else if (MAX_DATA_ENTRIES > extractedData.length) {
    const { cancelClicked } = await chrome.storage.local.get('cancelClicked');
    console.log('cancelClicked out-->', cancelClicked);
    if (cancelClicked) {
      return;
    }
    await chrome.runtime.sendMessage({
      command: 'gSearchScrap_Again',
      extractedData: extractedData,
      // pdfUrls: pdfUrls, // Send the PDF URLs separately
    });
    console.log('clickNextButton');
    await new Promise((resolve) =>
      setTimeout(() => {
        resolve(clickNextButton());
      }, 2000)
    );
  } else {
    console.log('fix the code');
  }

  console.log('No send message and click next');
}

function clickNextButton() {
  const button = document.querySelector('#pnnext');

  if (button) {
    button.click({ once: true });
    console.log('Clicked the element with class "SJajHc.NVbCr".');
    return 'success';
  } else {
    console.log('Element with class "SJajHc.NVbCr" not found.');
    return 'failed';
  }
}

// listen for message from background in index -> main file
