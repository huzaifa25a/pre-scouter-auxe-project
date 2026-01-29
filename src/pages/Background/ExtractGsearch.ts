
// Define the structure of the extracted data object
interface ExtractedData {
  title: string;
  url: string;
  source: string;
  description: string;
  faviconUrl: string;
}

export function extractDataFromAnchor(anchor: Element): ExtractedData | null {
  // Extracting the title
  const titleElement = anchor.querySelector<HTMLHeadingElement>(
    'h3.LC20lb.MBeuO.DKV0Md'
  );
  const title = titleElement ? titleElement.innerText : '';

  // Extracting the URL
  const urlElement =
    anchor.querySelector<HTMLAnchorElement>('a[jsname="UWckNb"]');
  const url = urlElement ? urlElement.href : '';

  // Extracting the description
  const descriptionElement = anchor.querySelector<HTMLDivElement>(
    'div.VwiC3b.yXK7lf.lVm3ye.r025kc.hJNv6b.Hdw6tb'
  );
  const description = descriptionElement ? descriptionElement.innerText : '';

  // Extracting the source
  const sourceElement = anchor.querySelector<HTMLSpanElement>('span.VuuXrf');
  const source = sourceElement ? sourceElement.innerText : '';

  // Extracting the favicon or image URL
  const faviconElement = anchor.querySelector<HTMLImageElement>(
    'div.eqA2re > img.XNo5Ab'
  );
  const faviconUrl = faviconElement ? faviconElement.src : '';

  // Returning the extracted data as an object if at least one field is not empty
  if (title || url || description || source) {
    return {
      title,
      url,
      source,
      description,
      faviconUrl, // Include favicon or image URL in the returned object
    };
  } else {
    return null; // Skip empty data objects
  }
}

const MAX_DATA_ENTRIES = 50;
let extractedData: ExtractedData[] = [];

function handleMutations(
  mutationsList: MutationRecord[],
  observer: MutationObserver
): void {
  const anchors = document.querySelectorAll<Element>('.MjjYud');

  if (extractedData.length < MAX_DATA_ENTRIES) {
    anchors.forEach((doc) => {
      const data = extractDataFromAnchor(doc);
      if (data) {
        extractedData.push(data);
      }
    });

    console.log('Google search extracted data:', extractedData);

    if (extractedData.length >= MAX_DATA_ENTRIES) {
      console.log('Data length reached maximum. Disconnecting observer.');
      observer.disconnect();
    } else {
      const moreResultsLink = document.querySelector<HTMLAnchorElement>(
        'a[aria-label="More results"]'
      );
      if (moreResultsLink) {
        console.log('Clicking on "More results" link.');
        moreResultsLink.click();
      }
    }
  } else {
    console.log('Data length reached maximum. Disconnecting observer.');
    observer.disconnect();
  }
}

// Example usage of handleMutations with MutationObserver
const observer = new MutationObserver(handleMutations);
observer.observe(document, { childList: true, subtree: true });
