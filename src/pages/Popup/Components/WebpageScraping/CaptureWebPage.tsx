import React, { useEffect, useState } from 'react';
import WebPageLinkCopied from '../Common/linkCopied';
import { useNotebookContext } from '../Utils/ContextStore';

export default function CaptureWebPage() {
  const { adjustClicked, saveClicked } = useNotebookContext();

  return (
    <>
      {!adjustClicked && <WebPageLinkCopied />}
      <div className="relative">
        <Cards />
      </div>
    </>
  );
}

// cards for current page title and url
export function Cards() {
  const { saveClicked } = useNotebookContext();
  const [pageInfo, setPageInfo] = useState({
    favicon: '',
    pageUrl: '',
    pageTitle: '',
    truncatedTitle: '',
  });
  function extractDomain(url: any) {
    // Regex to match domain in URLs (supports http, https, www, without www, etc.)
    const domainRegex = /^(?:https?:\/\/)?(?:www\.)?([^\/\r\n]+)(?:\/|$)/i;
    const match = url.match(domainRegex);
    return match && match[1];
  }
  useEffect(() => {
    chrome.tabs.query(
      { active: true, currentWindow: true },
      async function (tabs) {
        let { capturedWebPageInfo } = await chrome.storage.local.get(
          'capturedWebPageInfo'
        );
        // setCapturedWebPageInfo(capturedWebPageInfo);
        if (
          saveClicked === 'Saving' &&
          capturedWebPageInfo?.favIconUrl &&
          capturedWebPageInfo.title &&
          capturedWebPageInfo.url
        ) {
          setPageInfo({
            favicon: capturedWebPageInfo?.favIconUrl,
            pageTitle: capturedWebPageInfo?.title,
            pageUrl: capturedWebPageInfo?.url,
            truncatedTitle:
              capturedWebPageInfo?.title?.length > 90
                ? capturedWebPageInfo?.title?.slice(0, 89) + '...'
                : capturedWebPageInfo?.title || '',
          });
        } else {
          console.log(tabs[0]);
          if (tabs[0].title) {
            setPageInfo({
              favicon: tabs[0].favIconUrl || '',
              pageUrl: extractDomain(tabs[0].url) || '',
              pageTitle: tabs[0].title || '', // Store full title
              truncatedTitle:
                tabs[0].title?.length > 90
                  ? tabs[0].title?.slice(0, 89) + '...'
                  : tabs[0].title || '', // Truncated title for display
            });
          }
        }
      }
    );
  }, []);

  return (
    <div className="grid grid-cols-12 bg-white px-4 py-2 rounded-lg mt-4">
      <div className="col-span-1 mt-1">
        {pageInfo.favicon === '' ? (
          <div className="flex items-center justify-center w-5 h-5 bg-blue-500 rounded-full text-white text-xs font-bold shadow-md cursor-pointer transform hover:scale-110 transition duration-300">
            pS
          </div>
        ) : (
          <img
            className="bg-slate-200 rounded-full  w-6 h-6"
            src={pageInfo.favicon}
            alt="favicon"
          />
        )}
      </div>
      <div className="col-span-11 flex flex-col items-start justify-center pl-1">
        <h3 className="relative group text-[#323843] break-all font-medium text-base">
          {pageInfo.truncatedTitle}
          {pageInfo.truncatedTitle.length > 90 && (
            <h3 className="absolute text-[#485060] bg-white w-[448px] font-normal font-Roboto text-[14px] leading-[21px] p-[12px] rounded-md gap-[4px] shadow-[0px_4px_6px_-2px_rgba(16,24,40,0.03),0px_12px_16px_-4px_rgba(16,24,40,0.08)] z-[9999] hidden group-hover:block ml-[-64px] mt-[2px]">
              {pageInfo.pageTitle} {/* Show full title in tooltip */}
            </h3>
          )}
        </h3>
        <p className="text-[#485060] break-all font-normal text-sm mt-1 leading-[21px]">
          {pageInfo.pageUrl}
        </p>
      </div>
    </div>
  );
}
