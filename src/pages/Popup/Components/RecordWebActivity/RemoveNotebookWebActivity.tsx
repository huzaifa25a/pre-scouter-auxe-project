import React, { useEffect, useState } from 'react';
import { useNotebookContext } from '../Utils/ContextStore';

interface Item {
  scrappedContent: string;
  faviconUrl: string;
  pageTitle: string;
  pageUrl: string;
  imageUrl: string;
  pageName: string;
  requiredCredentials: string;
}

const ItemList: React.FC = () => {
  const { stopRecordingButtonClicked } = useNotebookContext();
  // Sample data for demonstration purposes
  const [items, setItems] = useState<Item[]>([]);
  const checkForLocalStates = async () => {
    const data = await chrome.storage.local.get('WebActivityScrappedData');
    setItems(data.WebActivityScrappedData);
  };

  useEffect(() => {
    checkForLocalStates();
  }, []);
  chrome.storage.onChanged.addListener(async function (changes, namespace) {
    for (let [key] of Object.entries(changes)) {
      console.log('key', key);
      if (key === 'WebActivityScrappedData') {
        checkForLocalStates();
      }
    }
  });
  const removeItem = async (id: string) => {
    const updatedItems = items.filter((item) => item.pageUrl !== id);
    setItems(updatedItems);
    await chrome.storage.local.set({ WebActivityScrappedData: updatedItems });
    console.log('updatedItems after remove', updatedItems);
  };

  return (
    <div className="w-[416px] h-[224px] bg-white rounded-lg p-3 overflow-y-auto shadow">
      {!items || items.length === 0 ? (
        <h1 className="text-center font-bold text-2xl">No page is recorded!</h1>
      ) : (
        <>
          {items.map((item) => (
            <div
              key={item.pageUrl}
              className="flex justify-between items-center p-2 mb-2 bg-white rounded-lg"
            >
              <div className="flex items-start">
                <img
                  src={item.faviconUrl}
                  alt="Icon"
                  className="mr-2 w-6 h-6"
                />{' '}
                {/* Image before the text */}
                <div className="w-[275px] overflow-hidden">
                  <div className="truncate max-w-[275px] text-left text-gray-800 mb-1 font-medium text-[16px] leading-[24px] tracking-[0.15px] font-Roboto">
                    {item.pageTitle}
                  </div>
                  <div className="text-[14px] font-normal leading-[20px] tracking-[0.25px] text-left font-Roboto truncate max-w-[244px]">
                    {item.pageUrl}
                  </div>
                </div>
              </div>
              <button
                disabled={stopRecordingButtonClicked}
                className="text-[rgba(73,69,79,1)]"
                onClick={() => removeItem(item.pageUrl)}
              >
                Remove
              </button>
            </div>
          ))}
        </>
      )}
    </div>
  );
};

export default ItemList;
