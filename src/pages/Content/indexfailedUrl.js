import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.command === 'seeAllfailedUrls') {
    const { failedLinkedUrls } = await chrome.storage.local.get(
      'failedLinkedUrls'
    );
    const MainApp = () => {
      // State to control the visibility of the popup
      const [isVisible, setIsVisible] = useState(true);
      const errorIcon = chrome.runtime.getURL('/img/error-icon.svg');
      const failedUrlCross = chrome.runtime.getURL(
        '/img/failedUrlCross-icon.svg'
      );
      // Function to close the popup
      const closePopup = () => {
        setIsVisible(false);
        const auxeeComponents = document.getElementById('auxeeIframe');
        if (auxeeComponents) {
          document.body.removeChild(auxeeComponents); // Remove the popup container from the DOM
        }
      };

      // Return nothing if the popup is closed
      if (!isVisible) {
        return null;
      }

      return (
        <div style={popupContainerStyle}>
          <div style={popupStyle}>
            {/* Header */}
            <div style={headerStyle}>
              <p style={headerTextStyle}>
                Not all linked content could be captured
              </p>
              <button onClick={closePopup} style={closeButtonStyle}>
                <img
                  src={failedUrlCross}
                  alt="Close"
                  style={{ width: '24px', height: '24px' }}
                />
              </button>
            </div>
            <hr style={dividerStyle} />

            {/* Source of Linked Content */}
            <div style={{ marginBottom: '' }}>
              <p
                style={{
                  font: 'Roboto',
                  fontWeight: '400',
                  color: '#79849B',
                  marginBottom: '4px',
                }}
              >
                Source of linked content
              </p>
              <div style={sourceStyle}>
                <img
                  src={failedLinkedUrls.activeTabDetails.favIconUrl}
                  alt="favicon"
                  style={logoStyle}
                />

                <div>
                  <p
                    style={{
                      font: 'Roboto',
                      fontWeight: '500',
                      fontSize: '14px',
                    }}
                  >
                    {failedLinkedUrls.activeTabDetails.tabTitle}
                  </p>
                  <p
                    style={{
                      color: '#666',
                      fontWeight: '400',
                      fontSize: '14px',
                    }}
                  >
                    {failedLinkedUrls.activeTabDetails.tabUrl.slice(0, 110)}...
                  </p>
                </div>
              </div>
            </div>

            {/* List of uncaptured files */}
            <p
              style={{
                marginTop: '16px',
                font: 'Roboto',
                fontWeight: '400',
                fontSize: '16px',
                color: '#79849B',
                marginBottom: '4px',
              }}
            >
              Linked content that could not be captured.
            </p>
            <div style={ContentStyle}>
              <ul style={listStyle}>
                {failedLinkedUrls.failedUrls.map((url, index) => (
                  <li key={url} style={listItemStyle}>
                    <img
                      src={errorIcon}
                      alt="Document Icon"
                      style={iconStyle}
                    />
                    <span>Unable to scrap title</span>
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={linkStyle}
                    >
                      {url}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <hr style={dividerStyle} />

            {/* Close button at the bottom */}
            <div style={{ textAlign: 'right' }}>
              <button onClick={closePopup} style={bottomCloseButtonStyle}>
                Close
              </button>
            </div>
          </div>
        </div>
      );
    };

    // Styles
    const ContentStyle = {
      border: '1px solid #B9BFCB',
      borderRadius: '8px',
      height: '420px',
      overflow: 'auto',
    };
    const popupContainerStyle = {
      position: 'fixed', // Make it fixed to the viewport
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 9999,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.4)',
    };

    const popupStyle = {
      width: '755px', // Fixed width
      height: '742px', // Fixed height
      backgroundColor: '#fff',
      padding: '20px',
      borderRadius: '8px',
      boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
      position: 'relative',
    };

    const headerStyle = {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      height: '24px',
    };

    const headerTextStyle = {
      font: 'Roboto',
      fontSize: '18px',
      fontWeight: '500',
      textAlign: 'left',
    };

    const closeButtonStyle = {
      background: 'transparent',
      border: 'none',
      fontSize: '18px',
      cursor: 'pointer',
    };

    const dividerStyle = {
      margin: '16px 0',
      border: 'none',
    };

    const sourceStyle = {
      display: 'flex',
      alignItems: 'center',
      height: '65px',

      padding: '8px',
      border: '1px solid #B9BFCB',
      borderRadius: '8px',
    };

    const logoStyle = {
      width: '32px',
      height: '32px',
      marginRight: '8px',
    };

    const listStyle = {
      listStyle: 'none',
      paddingLeft: '8px',
      marginTop: '8px',
    };

    const listItemStyle = {
      display: 'flex',
      alignItems: 'center',
      padding: '8px 0',
    };

    const iconStyle = {
      marginRight: '8px',
    };

    const linkStyle = {
      color: '#79849B',
      fontWeight: '400',
      padding: '8px',
      font: 'Roboto',
      fontSize: '12px',

      textAlign: 'left',
    };

    const bottomCloseButtonStyle = {
      position: 'absolute',
      right: '20px',
      bottom: '20px',
      width: '84px',
      height: '33px',
      backgroundColor: '#007bff',
      color: '#fff',
      border: 'none',
      padding: '10px 16px',
      borderRadius: '33px',
      cursor: 'pointer',
    };

    // App component
    const App = () => {
      return <MainApp />;
    };

    const iframe = document.createElement('iframe');
    iframe.setAttribute('id', 'auxeeIframe');
    iframe.style.position = 'fixed';
    iframe.style.top = '0';
    iframe.style.left = '0';
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.border = 'none';
    iframe.style.zIndex = '9999';
    iframe.style.backgroundColor = 'rgba(0, 0, 0, 0.4)'; // Optional: for background dim effect
    document.body.appendChild(iframe);

    // Access the iframe's document
    const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;

    // Create a <link> element to load the Google Font
    const googleFontLink = iframeDoc.createElement('link');
    googleFontLink.rel = 'stylesheet';
    googleFontLink.href =
      'https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&display=swap'; // Example font
    iframeDoc.head.appendChild(googleFontLink);
    iframeDoc.body.style.fontFamily = 'Roboto';

    // // Inject CSS for scrollbar
    const scrollbarStyle = iframeDoc.createElement('style');
    scrollbarStyle.textContent = iframeDoc.head.appendChild(scrollbarStyle);
    const auxeeComponents = iframeDoc.createElement('div');
    auxeeComponents.setAttribute('id', 'auxeeSection');
    iframeDoc.body.appendChild(auxeeComponents);

    // Creating the React root in the iframe
    const root = createRoot(auxeeComponents);
    root.render(<App />);
  }
});
