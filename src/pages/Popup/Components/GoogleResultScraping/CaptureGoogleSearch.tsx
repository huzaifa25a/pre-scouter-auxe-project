import React, { useEffect, useState } from 'react';
import WebPageLinkCopied from '../Common/linkCopied';
import LinearDeterminate from '../Common/progressBar';
import { useNotebookContext } from '../Utils/ContextStore';

export default function CaptureGoogleSearch() {
  const { adjustClicked, saveClicked } = useNotebookContext();

  return (
    <div className="flex items-center">
      {adjustClicked ? (
        <div className="relative">
          <GoogleSearchCard />
          {saveClicked !== 'Save' && (
            <div className="absolute w-full bottom-0">
              <LinearDeterminate />
            </div>
          )}
        </div>
      ) : (
        <WebPageLinkCopied />
      )}
    </div>
  );
}

const GoogleSearchCard: React.FC = () => {
  const { saveClicked } = useNotebookContext();
  const [pageInfo, setPageInfo] = useState<{
    fullQuery: string;
    trimmedQuery: string;
  } | null>(null);

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (tabs.length > 0) {
        const GsearchActiveTab = tabs[0];
        const searchQuery = extractSearchQuery(GsearchActiveTab.url);
        const trimmedQuery = trimQuery(searchQuery);

        setPageInfo({
          fullQuery: searchQuery || '',
          trimmedQuery,
        });
      }
    });

    function extractSearchQuery(url?: string): string {
      if (!url) return '';
      const urlParams = new URL(url).searchParams;
      return urlParams.get('q') || ''; // Extract 'q' parameter from URL
    }

    function trimQuery(query: string | undefined): string {
      if (!query) return '';
      const words = query.split(' ');
      return words.length > 3 ? words.slice(0, 3).join(' ') + '...' : query;
    }
  }, [saveClicked]);

  return (
    <div className="relative group">
      <div
        className="bg-white w-[416px] h-[56px] rounded-[60px] items-center flex shadow-[0px_2px_6px_2px_rgba(165,145,145,0.15)]"
        // title={pageInfo?.fullQuery || ''} // Full query on hover
      >
        <p className="ml-[28px] font-Roboto text-[#323843] text-[16px] font-normal">
          {pageInfo?.trimmedQuery || ''}
        </p>
      </div>
      {pageInfo?.fullQuery && pageInfo.fullQuery.split(' ').length > 3 && (
        <span className="absolute bg-white w-[448px] text-[#485060] text-[14px] font-Roboto font-normal shadow-[0px_4px_6px_-2px_rgba(16,24,40,0.03),0px_12px_16px_-4px_rgba(16,24,40,0.08)] rounded-md p-[12px] gap-[4px] mt-[5px] leading-[21px] left-[-16px] hidden group-hover:block z-[9999]">
          {pageInfo.fullQuery}
        </span>
      )}
    </div>
  );
};
