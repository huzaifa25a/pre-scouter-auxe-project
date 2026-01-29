import React, { useEffect } from 'react';

import linkCopiedIcon from '../../../../assets/img/linkCopied.svg';
export default function WebPageLinkCopied() {
  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (tabs.length > 0) {
        const activeTab = tabs[0];
        if (activeTab.id && activeTab.url) {
          const tabUrl = activeTab.url;
          console.log('taburl===', tabUrl);

          // Copy tab URL to clipboard
          navigator.clipboard.writeText(tabUrl);
          // Send a message to the active tab (example command)
        }
      } else {
        console.error('No active tab found.');
      }
    });
  }, []);
  return (
    <div className="flex mt-2 items-center">
      <img className="ml-7" src={linkCopiedIcon} alt="" />
      <h3 className="ml-4 font-normal text-base text-fade-secondary">
        Link is copied to clipboard
      </h3>
    </div>
  );
}
