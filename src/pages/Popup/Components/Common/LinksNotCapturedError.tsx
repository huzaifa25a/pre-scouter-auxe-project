import React, { useEffect, useState } from 'react';
import errorCross from '../../../../assets/img/errorCross-icon.svg';
import { useNotebookContext } from '../Utils/ContextStore';

interface Props {
  value: string;
}
interface FailedUrlDetails {
  activeTabDetails: {
    favIconUrl: string;
    tabTitle: string;
    tabUrl: string;
  };
  failedUrls: [string];
  selectedNotebooks: [
    {
      cardId: null;
      pageId: string;
      label: string;
      cardName: string;
    }
  ];
}
//
const LinksNotCaptured: React.FC<Props> = ({ value }) => {
  const { linkedUrlError, setLinkedUrlError } = useNotebookContext();
  const [failedUrlDetails, setFailedUrlDetails] = useState<FailedUrlDetails>({
    activeTabDetails: {
      favIconUrl: '',
      tabTitle: '',
      tabUrl: '',
    },
    failedUrls: [''],
    selectedNotebooks: [
      {
        cardId: null,
        pageId: '',
        label: '',
        cardName: '',
      },
    ],
  });

  useEffect(() => {
    const getLocalStates = async () => {
      const { failedLinkedUrls } = await chrome.storage.local.get(
        'failedLinkedUrls'
      );
      console.log('failedLinkedUrls', failedLinkedUrls);
      if (failedLinkedUrls.failedUrls.length > 0) {
        setFailedUrlDetails(failedLinkedUrls);
      } else {
        setFailedUrlDetails({
          activeTabDetails: {
            favIconUrl: 'No Data identified!',
            tabTitle: 'No Data identified!',
            tabUrl: 'No Data identified!',
          },
          failedUrls: ['No Data identified!'],
          selectedNotebooks: [
            {
              cardId: null,
              pageId: 'No Data identified!',
              label: 'No Data identified!',
              cardName: 'No Data identified!',
            },
          ],
        });
      }
    };
    getLocalStates();
  }, []);

  const seeAllLinks = async () => {
    chrome.tabs.query(
      {
        active: true,
        currentWindow: true,
      },
      (tabs) => {
        if (tabs[0].id !== undefined) {
          chrome.tabs
            .sendMessage(tabs[0].id, { command: 'seeAllfailedUrls' })
            .catch(async (error) => {
              if (tabs[0].id) {
                await chrome.tabs.reload(tabs[0].id);
                setTimeout(() => {
                  if (tabs[0].id) {
                    chrome.tabs.sendMessage(tabs[0].id, {
                      command: 'seeAllfailedUrls',
                    });
                  }
                }, 2500);
              }
            });
        }
      }
    );
  };

  // Don't display anything if there's no error
  if (!linkedUrlError) return null;

  return (
    <div className="flex items-center mt-2 justify-between w-[416px] h-auto gap-[8px] bg-[#FFFCF5] border border-[#FEC84B] p-[16px] rounded-lg mb-[8px]">
      {/* Left Section - Figma Icon */}
      <img
        src={failedUrlDetails.activeTabDetails.favIconUrl}
        alt="Figma Icon"
        className="w-[30px] h-[30px] mr-[8px]"
      />

      {/* Middle Section */}
      <div className="flex-grow">
        <p className="text-xs font-medium text-gray-900">
          {failedUrlDetails.selectedNotebooks[0].label}
        </p>
        <p className="text-sm font-semibold text-gray-900">
          {failedUrlDetails.activeTabDetails.tabTitle}
        </p>
        <p className="text-xs text-gray-500">
          {failedUrlDetails.failedUrls.length}
        </p>
      </div>

      {/* Right Section */}
      <div className="flex flex-col items-end justify-between">
        {/* "See failed links" clickable text */}
        <button onClick={seeAllLinks} className="text-xs text-blue-500">
          See failed links
        </button>

        {/* Close Icon */}
        <button
          className="mt-[8px] p-[4px]"
          onClick={() => {
            setLinkedUrlError(false);
            // Add your handler logic here for closing the error
          }}
        >
          <img
            src={errorCross}
            alt="close-icon"
            className="w-[16px] h-[16px]"
          />
        </button>
      </div>
    </div>
  );
};

export default LinksNotCaptured;
